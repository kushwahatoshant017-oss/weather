import { Response } from 'express';
import { notificationService } from '@services/notification.service';
import { sendSuccess, sendPaginated } from '@utils/response';
import { asyncHandler } from '@middleware/errorHandler';
import { AuthRequest } from '@typings/index';
import { parsePagination } from '@utils/helpers';

export const getNotifications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page, limit } = parsePagination(req.query as any);
  const result = await notificationService.findAll(req.user!.userId, page, limit);
  sendPaginated(res, result.data, result.total, result.page, result.limit, 'Notifications retrieved');
});

export const markAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  await notificationService.markAsRead(req.params.id as string, req.user!.userId);
  sendSuccess(res, null, 'Notification marked as read');
});

export const markAllAsRead = asyncHandler(async (req: AuthRequest, res: Response) => {
  await notificationService.markAllAsRead(req.user!.userId);
  sendSuccess(res, null, 'All notifications marked as read');
});

export const getUnreadCount = asyncHandler(async (req: AuthRequest, res: Response) => {
  const count = await notificationService.getUnreadCount(req.user!.userId);
  sendSuccess(res, { unreadCount: count }, 'Unread count retrieved');
});
