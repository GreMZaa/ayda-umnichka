import { NextRequest } from 'next/server';
import { BalanceService } from '../services/balance.service';
import {
  validateAdminBalanceAdjust,
  validateStudentBalanceAdjust,
} from '../validators/balance.validator';
import { extractAuthContext } from '../middleware/authGuard';
import { apiSuccess, apiError } from '../middleware/apiErrors';
import { checkRateLimit, getClientIp } from '../middleware/rateLimiter';

export class BalanceController {
  static async adjustAdmin(req: NextRequest) {
    try {
      const auth = extractAuthContext(req);
      if (!auth.isAdmin) {
        return apiError('Доступ запрещен. Требуются права администратора.', 403);
      }

      const body = await req.json();
      const validated = validateAdminBalanceAdjust(body);
      const result = await BalanceService.adjustAdminBalance(validated, auth);
      return apiSuccess(result, 200);
    } catch (err: any) {
      return apiError(err.message || 'Internal error', err.statusCode || 400);
    }
  }

  static async adjustStudent(req: NextRequest) {
    try {
      const auth = extractAuthContext(req);
      if (!auth.isTeacher && !auth.isAdmin) {
        return apiError(
          'Только преподаватель или администратор может изменять баланс ученика.',
          403
        );
      }

      const ip = getClientIp(req);
      const limit = checkRateLimit(`balance_adjust_${auth.userId || ip}`, 30, 5 * 60 * 1000);
      if (!limit.allowed) {
        return apiError(`Слишком много изменений баланса. Повторите через ${limit.retryAfter} сек.`, 429);
      }

      const body = await req.json();
      const validated = validateStudentBalanceAdjust(body);
      const result = await BalanceService.adjustStudentBalance(validated, auth);
      return apiSuccess(result, 200);
    } catch (err: any) {
      console.error('BalanceController.adjustStudent error:', err);
      return apiError(err.message || 'Internal server error', err.statusCode || 500);
    }
  }
}
