import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError } from '../../errors/AppError';
import * as service from './notification.service';
import { listNotificationsQuerySchema } from './notification.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const { limit, offset, unreadOnly } = listNotificationsQuerySchema.parse(req.query);
  const result = await service.listNotifications(authUser.accessToken, authUser.id, limit, offset, Boolean(unreadOnly));
  sendSuccess(res, 'Notifications retrieved', result);
});

export const getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const count = await service.getUnreadCount(authUser.accessToken, authUser.id);
  sendSuccess(res, 'Unread count retrieved', { count });
});

export const markAllRead = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const count = await service.markAllRead(authUser.accessToken, authUser.id);
  sendSuccess(res, 'All notifications marked as read', { success: true, count });
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await service.markNotificationRead(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Notification marked as read', { success: true });
});
