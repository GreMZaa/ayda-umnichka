import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import { env } from '../config/env';
import { SESSION_COOKIE_NAME, SessionPayload } from '@/lib/sessionToken';

export interface AuthContext {
  isAuthenticated: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  role?: string;
  userId?: string;
  authUserId?: string;
}

function getRawSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
}

function verifySessionTokenSync(token?: string | null): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const secret = getRawSecret();
  if (!secret || secret === 'mock-key' || secret === 'admin_secret') {
    return null;
  }

  try {
    const [bodyB64, sigB64] = parts;
    const key = crypto.createHash('sha256').update(`aida-session:${secret}`).digest();
    const expectedSig = crypto.createHmac('sha256', key).update(bodyB64).digest('base64url');

    const actualBuf = Buffer.from(sigB64);
    const expectedBuf = Buffer.from(expectedSig);
    if (actualBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(actualBuf, expectedBuf)) {
      return null;
    }

    const decoded = Buffer.from(bodyB64, 'base64url').toString('utf8');
    const parsed = JSON.parse(decoded) as SessionPayload;
    if (!parsed || !parsed.uid || !parsed.role || typeof parsed.exp !== 'number') {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    if (parsed.role !== 'admin' && parsed.role !== 'teacher' && parsed.role !== 'student') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractAuthContext(req: NextRequest): AuthContext {
  const authHeader = req.headers.get('authorization');
  const hasSecret = Boolean(
    env.ADMIN_SECRET_KEY &&
      env.ADMIN_SECRET_KEY.length >= 16 &&
      authHeader &&
      authHeader === `Bearer ${env.ADMIN_SECRET_KEY}`
  );

  const sessionToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionTokenSync(sessionToken);

  const isAdmin = Boolean(hasSecret || session?.role === 'admin');
  const isTeacher = Boolean(isAdmin || session?.role === 'teacher');

  return {
    isAuthenticated: Boolean(hasSecret || session),
    isAdmin,
    isTeacher,
    role: hasSecret ? 'admin' : session?.role,
    userId: session?.uid,
    authUserId: session?.authId,
  };
}
