import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/server/config/database';
import {
  isTelegramAlertConfigured,
  sendTicketToTelegram,
} from '@/server/services/telegramAlert.service';
import { extractAuthContext } from '@/server/middleware/authGuard';
import { checkRateLimit, getClientIp } from '@/server/middleware/rateLimiter';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = extractAuthContext(req);
    const { searchParams } = new URL(req.url);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get('limit') || 30)));
    const requestedUserId = searchParams.get('userId')?.trim();

    if (!auth.isAdmin && !auth.isTeacher) {
      if (!auth.userId || !requestedUserId || auth.userId.toLowerCase() !== requestedUserId.toLowerCase()) {
        return NextResponse.json({ success: false, error: 'Доступ запрещён' }, { status: 403 });
      }
    }

    const userId = auth.isAdmin || auth.isTeacher ? requestedUserId : auth.userId;

    let query = supabaseServer
      .from('support_tickets')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      telegramConfigured: isTelegramAlertConfigured(),
      tickets: data || [],
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`tickets_post_${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: `Слишком много обращений. Повторите через ${rate.retryAfter} сек.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const description = String(body.description || '').trim();
    const subject = String(body.subject || '').trim() || 'Обращение в поддержку';
    const category = String(body.category || 'bug').trim();

    if (!description || description.length < 3) {
      return NextResponse.json(
        { success: false, error: 'Опишите проблему (минимум 3 символа)' },
        { status: 400 }
      );
    }

    const ticketCode = `T-${Math.floor(1000 + Math.random() * 9000)}`;
    const userId = body.userId ? String(body.userId).trim() : null;
    const userName = body.userName ? String(body.userName).trim() : null;
    const userRole = body.userRole ? String(body.userRole).trim() : null;
    const contact = body.contact ? String(body.contact).trim() : null;
    const pageUrl = body.pageUrl ? String(body.pageUrl).trim() : null;
    const roomToken = body.roomToken ? String(body.roomToken).trim() : null;
    const diagnostics =
      body.diagnostics && typeof body.diagnostics === 'object' ? body.diagnostics : null;

    const tgResult = await sendTicketToTelegram({
      ticketCode,
      category,
      subject,
      description,
      userId,
      userName,
      userRole,
      contact,
      pageUrl,
      roomToken,
      diagnostics,
    });

    const { data: inserted, error: insertErr } = await supabaseServer
      .from('support_tickets')
      .insert({
        ticket_code: ticketCode,
        user_id: userId,
        user_name: userName,
        user_role: userRole,
        category,
        subject,
        description,
        page_url: pageUrl,
        room_token: roomToken,
        diagnostics: diagnostics ? { ...diagnostics, contact } : contact ? { contact } : null,
        status: 'open',
        telegram_sent: tgResult.sent,
      })
      .select('*')
      .maybeSingle();

    if (insertErr) {
      console.error('[Tickets POST] DB insert error:', insertErr);
      return NextResponse.json(
        { success: false, error: insertErr.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      ticket: inserted,
      ticketCode,
      telegramConfigured: tgResult.configured,
      telegramSent: tgResult.sent,
    });
  } catch (err: any) {
    console.error('[Tickets POST] Error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Не удалось создать тикет' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const id = String(body.id || '').trim();
    const status = String(body.status || '').trim();
    if (!id || !['open', 'in_progress', 'resolved'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid id or status' }, { status: 400 });
    }

    const { data, error } = await supabaseServer
      .from('support_tickets')
      .update({ status })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, ticket: data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Server error' }, { status: 500 });
  }
}
