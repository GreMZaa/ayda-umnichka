/**
 * Telegram Bot alerting & support ticket delivery service.
 * Uses safe HTML formatting so stack traces and Russian text never fail Markdown parsing.
 */

function escapeHtml(text: unknown): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getTelegramConfig(): { botToken: string; chatIds: string[]; apiBaseUrl: string } | null {
  const botToken = (
    process.env.TELEGRAM_ALERT_BOT_TOKEN ||
    process.env.TELEGRAM_BOT_TOKEN ||
    ''
  ).trim();
  const rawChats = (
    process.env.TELEGRAM_ALERT_CHAT_ID ||
    process.env.TELEGRAM_CHAT_ID ||
    ''
  ).trim();
  const apiBaseUrl = (
    process.env.TELEGRAM_API_BASE_URL ||
    'https://api.telegram.org'
  )
    .trim()
    .replace(/\/$/, '');

  if (!botToken || !rawChats) return null;

  const chatIds = rawChats
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  if (chatIds.length === 0) return null;
  return { botToken, chatIds, apiBaseUrl };
}

export function isTelegramAlertConfigured(): boolean {
  return getTelegramConfig() !== null;
}

export async function sendTelegramHtml(
  htmlText: string
): Promise<{ configured: boolean; sent: boolean; error?: string }> {
  const cfg = getTelegramConfig();
  if (!cfg) {
    return { configured: false, sent: false, error: 'TELEGRAM_ALERT_BOT_TOKEN or TELEGRAM_ALERT_CHAT_ID is not set' };
  }

  const safeText = htmlText.length > 4000 ? `${htmlText.slice(0, 3960)}\n... [обрезано]` : htmlText;
  let anySent = false;
  let lastError: string | undefined;

  for (const chatId of cfg.chatIds) {
    try {
      const res = await fetch(`${cfg.apiBaseUrl}/bot${cfg.botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: safeText,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      });

      if (res.ok) {
        anySent = true;
      } else {
        const errBody = await res.text().catch(() => '');
        lastError = `HTTP ${res.status}: ${errBody.slice(0, 200)}`;
        console.warn('[TelegramAlert] Delivery failed:', lastError);
      }
    } catch (err: any) {
      lastError = err?.message || 'Network error';
      console.warn('[TelegramAlert] Network error:', lastError);
    }
  }

  return { configured: true, sent: anySent, error: anySent ? undefined : lastError };
}

export async function sendErrorAlertToTelegram(payload: {
  message: string;
  name?: string;
  stack?: string;
  path?: string;
  userId?: string | null;
  role?: string | null;
  component?: string | null;
  userAgent?: string;
  additional?: Record<string, any> | null;
}) {
  const timeStr = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Samara' });
  const uaShort = payload.userAgent ? payload.userAgent.slice(0, 120) : '';
  const extraStr = payload.additional
    ? JSON.stringify(payload.additional, null, 0).slice(0, 400)
    : '';

  const lines = [
    `🚨 <b>АЙДАУМНИЧКА: ОШИБКА</b>`,
    `📍 <b>Страница:</b> <code>${escapeHtml(payload.path || '/')}</code>`,
    `👤 <b>Пользователь:</b> <code>${escapeHtml(payload.userId || 'Гость')}</code> (${escapeHtml(payload.role || 'guest')})`,
    payload.component ? `🧩 <b>Компонент:</b> <code>${escapeHtml(payload.component)}</code>` : '',
    `⚠️ <b>Ошибка:</b> <code>${escapeHtml(payload.name || 'Error')}: ${escapeHtml(payload.message)}</code>`,
    uaShort ? `📱 <b>Устройство:</b> <code>${escapeHtml(uaShort)}</code>` : '',
    extraStr ? `📎 <b>Детали:</b> <code>${escapeHtml(extraStr)}</code>` : '',
    `⏱ <b>Время (ТЛТ):</b> ${escapeHtml(timeStr)}`,
    payload.stack ? `\n<pre>${escapeHtml(payload.stack.slice(0, 900))}</pre>` : '',
  ].filter(Boolean);

  return sendTelegramHtml(lines.join('\n'));
}

const serverErrorSeen = new Map<string, number>();
const serverErrorTimestamps: number[] = [];

/**
 * Fire-and-forget server 500 alert with 60s deduplication and 10/min rate limit.
 */
export function reportServerError(
  error: unknown,
  context: { path?: string; component?: string; additional?: Record<string, any> } = {}
) {
  try {
    const errObj = error instanceof Error ? error : new Error(String(error || 'Server Error'));
    const now = Date.now();

    while (serverErrorTimestamps.length > 0 && now - serverErrorTimestamps[0] > 60000) {
      serverErrorTimestamps.shift();
    }
    if (serverErrorTimestamps.length >= 10) return;

    const sig = `${errObj.name}:${errObj.message}:${context.path || context.component || ''}`;
    const lastSeen = serverErrorSeen.get(sig);
    if (lastSeen && now - lastSeen < 60000) return;

    serverErrorSeen.set(sig, now);
    serverErrorTimestamps.push(now);

    void sendErrorAlertToTelegram({
      name: errObj.name || 'ServerError',
      message: errObj.message || 'Internal Server Error',
      stack: errObj.stack,
      path: context.path || '/api/*',
      userId: 'server',
      role: 'backend',
      component: context.component || 'API',
      userAgent: 'Next.js Server',
      additional: context.additional || null,
    });
  } catch (_) {}
}

export async function sendTicketToTelegram(ticket: {
  ticketCode: string;
  category: string;
  subject: string;
  description: string;
  userId?: string | null;
  userName?: string | null;
  userRole?: string | null;
  contact?: string | null;
  pageUrl?: string | null;
  roomToken?: string | null;
  diagnostics?: Record<string, any> | null;
}) {
  const timeStr = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Samara' });
  const categoryLabels: Record<string, string> = {
    call: 'Видеозвонок / Доска',
    bug: 'Ошибка на сайте',
    access: 'Вход / Баланс',
    question: 'Вопрос / Предложение',
  };
  const catLabel = categoryLabels[ticket.category] || ticket.category;

  let diagSummary = '';
  if (ticket.diagnostics && typeof ticket.diagnostics === 'object') {
    try {
      const compact = JSON.stringify(ticket.diagnostics, null, 2);
      diagSummary = compact.slice(0, 1100);
    } catch (_) {}
  }

  const lines = [
    `🎫 <b>НОВЫЙ ТИКЕТ #${escapeHtml(ticket.ticketCode)}</b>`,
    `🏷 <b>Категория:</b> ${escapeHtml(catLabel)}`,
    `📌 <b>Тема:</b> ${escapeHtml(ticket.subject)}`,
    `👤 <b>От:</b> ${escapeHtml(ticket.userName || 'Пользователь')} (<code>${escapeHtml(ticket.userId || 'guest')}</code> • ${escapeHtml(ticket.userRole || 'guest')})`,
    ticket.contact ? `📞 <b>Контакт:</b> <code>${escapeHtml(ticket.contact)}</code>` : '',
    ticket.pageUrl ? `📍 <b>Страница:</b> <code>${escapeHtml(ticket.pageUrl)}</code>` : '',
    ticket.roomToken ? `🎥 <b>Комната:</b> <code>${escapeHtml(ticket.roomToken)}</code>` : '',
    `⏱ <b>Время (ТЛТ):</b> ${escapeHtml(timeStr)}`,
    `\n📝 <b>Описание:</b>\n${escapeHtml(ticket.description.slice(0, 1200))}`,
    diagSummary ? `\n🔍 <b>Диагностика:</b>\n<pre>${escapeHtml(diagSummary)}</pre>` : '',
  ].filter(Boolean);

  return sendTelegramHtml(lines.join('\n'));
}
