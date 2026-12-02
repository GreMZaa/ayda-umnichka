import { NextRequest, NextResponse } from 'next/server';
import { sendErrorAlertToTelegram } from '@/server/services/telegramAlert.service';
import { checkRateLimit, getClientIp } from '@/server/middleware/rateLimiter';

export const dynamic = 'force-dynamic';

interface ErrorPayload {
  message: string;
  name?: string;
  stack?: string;
  path?: string;
  userId?: string | null;
  role?: string | null;
  component?: string | null;
  userAgent?: string;
  timestamp?: string;
  additional?: Record<string, any>;
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`monitoring_err_${ip}`, 20, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ success: true, rateLimited: true }, { status: 429 });
    }

    const body: ErrorPayload = await req.json();

    const timestamp = body.timestamp || new Date().toISOString();
    const structuredLog = {
      level: 'ERROR',
      service: 'ayda-umnichka',
      type: 'CLIENT_OR_RUNTIME_EXCEPTION',
      error: {
        name: body.name || 'Error',
        message: body.message,
        stack: body.stack,
      },
      context: {
        path: body.path || '/',
        userId: body.userId || 'anonymous',
        role: body.role || 'guest',
        component: body.component || 'global',
        userAgent: body.userAgent,
      },
      timestamp,
    };

    // 1. Structured JSON output for cloud log aggregators (Vercel / Datadog / CloudWatch)
    console.error(JSON.stringify(structuredLog));

    // 2. Instant Telegram Alerting via safe HTML service
    const tgResult = await sendErrorAlertToTelegram({
      message: body.message,
      name: body.name,
      stack: body.stack,
      path: body.path,
      userId: body.userId,
      role: body.role,
      component: body.component,
      userAgent: body.userAgent,
      additional: body.additional,
    });

    return NextResponse.json(
      {
        success: true,
        logged: true,
        telegramConfigured: tgResult.configured,
        telegramSent: tgResult.sent,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error('Monitoring error handler error:', err);
    return NextResponse.json({ error: 'Failed to log error' }, { status: 500 });
  }
}
