import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import * as controller from './notification.controller';

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);

/**
 * @openapi
 * /notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: List the caller's notifications
 *     description: >
 *       Ordered newest-first with a stable id tiebreak. Notifications are
 *       emitted by backend business events only — there is no endpoint to
 *       create one, and `notifications` has no INSERT grant for members.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: offset
 *         schema: { type: integer, default: 0 }
 *       - in: query
 *         name: unreadOnly
 *         schema: { type: boolean, default: false }
 *     responses:
 *       200: { description: Notifications retrieved }
 *       401: { description: Missing or invalid token }
 */
notificationsRouter.get('/', controller.listNotifications);

/**
 * @openapi
 * /notifications/unread-count:
 *   get:
 *     tags: [Notifications]
 *     summary: Count the caller's unread notifications
 *     description: Computed from persisted rows, not client state.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Unread count retrieved }
 *       401: { description: Missing or invalid token }
 */
notificationsRouter.get('/unread-count', controller.getUnreadCount);

/**
 * @openapi
 * /notifications/mark-all-read:
 *   post:
 *     tags: [Notifications]
 *     summary: Mark all of the caller's unread notifications as read
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Returns how many notifications were updated }
 *       401: { description: Missing or invalid token }
 */
notificationsRouter.post('/mark-all-read', controller.markAllRead);

/**
 * @openapi
 * /notifications/{id}/read:
 *   patch:
 *     tags: [Notifications]
 *     summary: Mark a single notification as read
 *     description: Ownership is enforced server-side; a foreign id returns 404 (no existence leak).
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Notification marked as read }
 *       404: { description: Notification not found or not owned by the caller }
 */
notificationsRouter.patch('/:id/read', controller.markNotificationRead);
