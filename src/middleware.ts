import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getLkOrigin, getMainSiteOrigin } from '@/lib/publicOrigins';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/sessionToken';

// System paths that have dedicated page handlers or are public assets
const SYSTEM_ROUTES = new Set([
  'admin',
  'teacher',
  'student',
  'login',
  'messenger',
  'room',
  'api',
  'sw.js',
  'manifest.json',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'favicon.ico',
  'icon.png',
  'logo.png',
  'logo.svg',
  'robots.txt',
  'sitemap.xml',
]);

export async function middleware(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const { pathname, search } = request.nextUrl;

  // Check if request is coming to the LK subdomain (e.g. lk-ayda-um.vercel.app or lk.example.ru)
  const isLkSubdomain = host.startsWith('lk-') || host.startsWith('lk.');

  // Cryptographically verified HttpOnly session cookie (HMAC-SHA256)
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(sessionToken);

  const applySecurityHeaders = (res: NextResponse) => {
    // 1. Delete any legacy agentation cookie
    if (request.cookies.has('agentation')) {
      res.cookies.delete('agentation');
    }

    const mainOrigin = getMainSiteOrigin();
    const lkOrigin = getLkOrigin();

    // 2. Security Headers (Defense-in-depth: CWE-693)
    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set(
      'Content-Security-Policy',
      `frame-ancestors 'self' ${mainOrigin} ${lkOrigin} https://*.vercel.app;`
    );
    res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.headers.set('X-XSS-Protection', '1; mode=block');
    res.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    res.headers.set('Permissions-Policy', 'camera=(self), microphone=(self), display-capture=(self)');

    return res;
  };

  // ─────────────────────────────────────────────────────────
  // 0. REDIRECT LOOP PROTECTION (Circuit Breaker)
  // ─────────────────────────────────────────────────────────
  const redirCount = parseInt(request.cookies.get('aida_rc')?.value || '0', 10);
  if (redirCount > 4) {
    // Break any recursive redirection loop immediately: render page or fall back to /login safely
    const response = NextResponse.next();
    response.cookies.delete('aida_rc');
    return applySecurityHeaders(response);
  }

  const safeRedirect = (targetUrl: URL | string, status = 307) => {
    const res = NextResponse.redirect(targetUrl, status);
    res.cookies.set('aida_rc', String(redirCount + 1), { path: '/', maxAge: 5 });
    return applySecurityHeaders(res);
  };

  // ─────────────────────────────────────────────────────────
  // 1. ROOT PATH HANDLING
  // ─────────────────────────────────────────────────────────
  if (pathname === '/') {
    // On LK subdomain:
    // If authenticated user, forward to their assigned personal cabinet
    // If NOT authenticated, forward to /login (ID is only issued after registration!)
    if (isLkSubdomain) {
      if (session) {
        const url = request.nextUrl.clone();
        if (session.role === 'admin') {
          url.pathname = '/admin';
        } else if (session.role === 'teacher') {
          url.pathname = '/teacher';
          url.searchParams.set('id', session.uid);
        } else {
          url.pathname = `/${session.uid}`;
        }
        return safeRedirect(url);
      }

      // Guest / unregistered: send to official login/registration page
      const loginUrl = new URL('/login', request.url);
      return safeRedirect(loginUrl);
    }

    // On main domain root, allow public landing
    const response = NextResponse.next();
    return applySecurityHeaders(response);
  }

  // ─────────────────────────────────────────────────────────
  // 2. RESTRICTED ROLE PAGES RBAC GUARD (CWE-306, CWE-285)
  // ─────────────────────────────────────────────────────────

  // Admin Portal: strictly for cryptographically verified 'admin'
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (session?.role !== 'admin') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      loginUrl.searchParams.set('error', 'forbidden');
      return safeRedirect(loginUrl);
    }
  }

  // Teacher Portal: strictly for cryptographically verified 'teacher' or 'admin'
  if (pathname.startsWith('/teacher')) {
    if (session?.role !== 'teacher' && session?.role !== 'admin') {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname + search);
      loginUrl.searchParams.set('error', 'forbidden');
      return safeRedirect(loginUrl);
    }
  }

  // Generic /student: redirect to user's personal ID or require login
  if (pathname === '/student') {
    if (session?.uid) {
      const url = request.nextUrl.clone();
      url.pathname = `/${session.uid}`;
      return safeRedirect(url);
    }

    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', '/student');
    return safeRedirect(loginUrl);
  }

  // Messenger and Video Rooms: require authenticated signed session
  if (pathname.startsWith('/messenger') || pathname.startsWith('/room/')) {
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname + search);
      loginUrl.searchParams.set('error', 'auth_required');
      return safeRedirect(loginUrl);
    }
  }

  // ─────────────────────────────────────────────────────────
  // 3. CABINET ID PROTECTION (IDOR / BOLA GUARD: CWE-639)
  // ─────────────────────────────────────────────────────────
  const pathParts = pathname.split('/').filter(Boolean);
  if (pathParts.length === 1 && !SYSTEM_ROUTES.has(pathParts[0].toLowerCase())) {
    const requestedId = decodeURIComponent(pathParts[0]).toLowerCase();

    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', `/${requestedId}`);
      loginUrl.searchParams.set('cabinetId', requestedId);
      loginUrl.searchParams.set('auth_required', '1');
      return safeRedirect(loginUrl);
    }

    const isOwner =
      session.uid.toLowerCase() === requestedId ||
      session.role === 'teacher' ||
      session.role === 'admin';

    if (!isOwner) {
      const ownUrl = request.nextUrl.clone();
      ownUrl.pathname = `/${session.uid}`;
      return safeRedirect(ownUrl);
    }
  }

  const response = NextResponse.next();
  return applySecurityHeaders(response);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, images, logos, static image files
     */
    '/((?!api|_next/static|_next/image|images|favicon.ico|icon.png|logo.png|logo.svg|sw.js|manifest.json|manifest.webmanifest|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)',
  ],
};
