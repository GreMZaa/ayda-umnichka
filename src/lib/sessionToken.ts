/**
 * Edge- and Node-compatible HMAC-SHA256 signed session tokens.
 * Uses Web Crypto API (globalThis.crypto.subtle) so it runs in Next.js Middleware (Edge)
 * as well as Node.js API route handlers.
 */

export const SESSION_COOKIE_NAME = 'aida_session';
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

export type SessionRole = 'admin' | 'teacher' | 'student';

export interface SessionPayload {
  uid: string;
  authId?: string;
  role: SessionRole;
  exp: number; // unix seconds
}

function getRawSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  // Derive a fixed 32-byte key via SHA-256 so any secret length is uniformly hashed
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(`aida-session:${secret}`));
  return crypto.subtle.importKey(
    'raw',
    digest,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signSessionToken(
  payload: Omit<SessionPayload, 'exp'>,
  ttlSeconds: number = SESSION_TTL_SECONDS
): Promise<string | null> {
  const secret = getRawSecret();
  if (!secret || secret === 'mock-key' || secret === 'admin_secret') {
    return null;
  }

  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };

  const enc = new TextEncoder();
  const bodyB64 = toBase64Url(enc.encode(JSON.stringify(fullPayload)));
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(bodyB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));

  return `${bodyB64}.${sigB64}`;
}

export async function verifySessionToken(token?: string | null): Promise<SessionPayload | null> {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const secret = getRawSecret();
  if (!secret || secret === 'mock-key' || secret === 'admin_secret') {
    return null;
  }

  try {
    const [bodyB64, sigB64] = parts;
    const enc = new TextEncoder();
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(sigB64);
    const valid = await crypto.subtle.verify('HMAC', key, sigBytes as unknown as BufferSource, enc.encode(bodyB64));
    if (!valid) return null;

    const decoded = new TextDecoder().decode(fromBase64Url(bodyB64));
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
