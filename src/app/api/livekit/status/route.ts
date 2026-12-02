import { NextRequest, NextResponse } from 'next/server';
import { extractAuthContext } from '@/server/middleware/authGuard';
import { isTelegramAlertConfigured } from '@/server/services/telegramAlert.service';

export const dynamic = 'force-dynamic';

function cleanEnv(val?: string | null): string {
  if (!val) return '';
  return val.replace(/^["'\uFEFF\u200B\s]+|["'\uFEFF\u200B\s]+$/g, '').trim();
}

export async function GET(req: NextRequest) {
  const auth = extractAuthContext(req);
  if (!auth.isAdmin && !auth.isTeacher) {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 });
  }

  const primaryUrl = cleanEnv(
    process.env.LIVEKIT_URL_PRIMARY ||
      process.env.LIVEKIT_URL ||
      process.env.NEXT_PUBLIC_LIVEKIT_URL
  );
  const primaryKey = cleanEnv(process.env.LIVEKIT_API_KEY_PRIMARY || process.env.LIVEKIT_API_KEY);
  const primarySecret = cleanEnv(
    process.env.LIVEKIT_API_SECRET_PRIMARY || process.env.LIVEKIT_API_SECRET
  );

  const primaryConfigured = Boolean(primaryUrl && primaryKey && primarySecret);
  const isSelfHosted = Boolean(
    primaryUrl && !primaryUrl.includes('livekit.cloud')
  );

  const turnUrl = cleanEnv(process.env.TURN_URL || process.env.NEXT_PUBLIC_TURN_URL);
  const telegramConfigured = isTelegramAlertConfigured();
  const telegramRelayUrl = cleanEnv(process.env.TELEGRAM_API_BASE_URL);
  const sessionSigningConfigured = Boolean(
    cleanEnv(process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY)
  );

  return NextResponse.json({
    enabled: primaryConfigured,
    mode: isSelfHosted ? 'self_hosted_vps' : 'cloud',
    isSelfHosted,
    serverUrl: primaryUrl || null,
    apiKeyMasked: primaryKey ? `${primaryKey.slice(0, 4)}***${primaryKey.slice(-3)}` : null,
    turnConfigured: Boolean(turnUrl || isSelfHosted),
    turnUrl: turnUrl || (isSelfHosted ? 'turns:rtc.45-8-147-29.sslip.io:5349' : null),
    telegramConfigured,
    telegramRelayConfigured: Boolean(telegramRelayUrl && !telegramRelayUrl.includes('api.telegram.org')),
    sessionSigningConfigured,
  });
}
