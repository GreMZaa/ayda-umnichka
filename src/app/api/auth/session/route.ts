import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, supabaseServer } from '@/server/config/database';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  SessionRole,
  signSessionToken,
  verifySessionToken,
} from '@/lib/sessionToken';

export const dynamic = 'force-dynamic';

function isHttpsRequest(req: NextRequest): boolean {
  const proto = req.headers.get('x-forwarded-proto') || req.nextUrl.protocol;
  return proto.includes('https');
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json(
    {
      authenticated: true,
      userId: session.uid,
      authId: session.authId || null,
      role: session.role,
    },
    { status: 200 }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const accessToken = typeof body?.accessToken === 'string' ? body.accessToken.trim() : '';

    if (!accessToken) {
      return NextResponse.json({ success: false, error: 'Missing accessToken' }, { status: 400 });
    }

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(accessToken);
    if (userErr || !userData?.user) {
      return NextResponse.json({ success: false, error: 'Invalid or expired session' }, { status: 401 });
    }

    const authUser = userData.user;

    // Optional global session revocation timestamp (unix seconds)
    const revokedBefore = Number(process.env.SESSION_REVOKED_BEFORE || '0');
    if (revokedBefore > 0 && authUser.last_sign_in_at) {
      const lastSignInSec = Math.floor(new Date(authUser.last_sign_in_at).getTime() / 1000);
      if (Number.isFinite(lastSignInSec) && lastSignInSec < revokedBefore) {
        return NextResponse.json(
          { success: false, error: 'Session revoked. Please sign in again.' },
          { status: 401 }
        );
      }
    }

    const meta = (authUser.user_metadata || {}) as Record<string, unknown>;

    // Resolve authoritative binding/profile from DB
    const { data: binding } = await supabaseServer
      .from('user_bindings')
      .select('public_id, role, full_name, balance_lessons')
      .eq('auth_user_id', authUser.id)
      .maybeSingle();

    const { data: profile } = !binding
      ? await supabaseServer
          .from('profiles')
          .select('public_id, role, full_name, balance_lessons')
          .eq('id', authUser.id)
          .maybeSingle()
      : { data: null };

    const dbRow = binding || profile;
    const dbRole = dbRow?.role;
    const metaRole = typeof meta.role === 'string' ? meta.role : undefined;

    // Security: NEVER grant 'admin' from mutable user_metadata alone; must come from DB record
    let resolvedRole: SessionRole = 'student';
    if (dbRole === 'admin' || dbRole === 'teacher' || dbRole === 'student') {
      resolvedRole = dbRole;
    } else if (metaRole === 'teacher') {
      resolvedRole = 'teacher';
    }

    const resolvedPublicId = String(
      dbRow?.public_id ||
        (typeof meta.public_id === 'string' ? meta.public_id : '') ||
        authUser.id
    )
      .trim()
      .toLowerCase();

    const signed = await signSessionToken({
      uid: resolvedPublicId,
      authId: authUser.id,
      role: resolvedRole,
    });

    if (!signed) {
      return NextResponse.json(
        { success: false, error: 'Session signing secret is not configured on server' },
        { status: 500 }
      );
    }

    const secure = isHttpsRequest(req);
    const res = NextResponse.json({
      success: true,
      user: {
        publicId: resolvedPublicId,
        authId: authUser.id,
        role: resolvedRole,
        fullName: dbRow?.full_name || (typeof meta.full_name === 'string' ? meta.full_name : null),
        balanceLessons: dbRow?.balance_lessons ?? 0,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, signed, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    });

    // UI convenience cookies (not trusted by server guards)
    res.cookies.set('aida_active_role', resolvedRole, {
      httpOnly: false,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    });
    res.cookies.set('aida_auth_user_id', resolvedPublicId, {
      httpOnly: false,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    });
    res.cookies.set('aida_user_id', resolvedPublicId, {
      httpOnly: false,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL_SECONDS,
    });

    return res;
  } catch (err: any) {
    console.error('POST /api/auth/session error:', err);
    return NextResponse.json({ success: false, error: 'Failed to establish session' }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  const clearOpts = { path: '/', maxAge: 0 };
  res.cookies.set(SESSION_COOKIE_NAME, '', { ...clearOpts, httpOnly: true });
  res.cookies.set('aida_active_role', '', clearOpts);
  res.cookies.set('aida_auth_user_id', '', clearOpts);
  res.cookies.set('aida_user_id', '', clearOpts);
  res.cookies.set('aida_role', '', clearOpts);
  return res;
}
