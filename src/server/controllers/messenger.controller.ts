import { NextRequest } from 'next/server';
import { MessengerService } from '../services/messenger.service';
import { extractAuthContext } from '../middleware/authGuard';
import { apiSuccess, apiError } from '../middleware/apiErrors';

export class MessengerController {
  static async getMessengerData(req: NextRequest) {
    try {
      const auth = extractAuthContext(req);
      if (!auth.isAuthenticated) {
        return apiError('Требуется авторизация', 401);
      }

      const { searchParams } = new URL(req.url);
      const queryUserId = searchParams.get('userId')?.trim() || searchParams.get('id')?.trim();
      const queryRole = searchParams.get('role')?.trim();

      const verifiedUserId = auth.userId || '';
      const verifiedRole = auth.role || '';

      // IDOR guard: non-admin/teacher cannot spy on someone else's messages
      let targetUserId = verifiedUserId || queryUserId || '';
      if (!auth.isTeacher && !auth.isAdmin && verifiedUserId && queryUserId && queryUserId !== verifiedUserId) {
        targetUserId = verifiedUserId;
      }

      const result = await MessengerService.getMessengerData({
        queryUserId: targetUserId,
        queryRole: auth.isAdmin ? queryRole : verifiedRole,
        cookieUserId: verifiedUserId,
        cookieRole: verifiedRole,
      });

      return apiSuccess(result, 200);
    } catch (err: any) {
      console.error('MessengerController.getMessengerData error:', err);
      return apiError(err.message || 'Ошибка сервера', err.statusCode || 500);
    }
  }

  static async sendMessage(req: NextRequest) {
    try {
      const auth = extractAuthContext(req);
      if (!auth.isAuthenticated) {
        return apiError('Требуется авторизация', 401);
      }

      const verifiedUserId = auth.userId || '';
      const body = await req.json();
      const effectiveSenderPublicId = (!auth.isAdmin && verifiedUserId) ? verifiedUserId : (body.senderPublicId || verifiedUserId);

      // Action: mark conversation messages as read
      if (body.action === 'mark_read') {
        const markResult = await MessengerService.markConversationRead({
          conversationId: body.conversationId,
          userId: body.userId,
          userPublicId: effectiveSenderPublicId,
        });
        return apiSuccess(markResult, 200);
      }

      const result = await MessengerService.sendMessage({
        ...body,
        senderPublicId: effectiveSenderPublicId,
      });
      return apiSuccess(result, 200);
    } catch (err: any) {
      console.error('MessengerController.sendMessage error:', err);
      return apiError(err.message || 'Ошибка отправки', err.statusCode || 500);
    }
  }
}
