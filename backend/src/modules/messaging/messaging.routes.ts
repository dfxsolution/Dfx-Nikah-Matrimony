import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import * as controller from './messaging.controller';

export const messagingRouter = Router();

messagingRouter.use(requireAuth);

/**
 * @openapi
 * /messages/conversations:
 *   get:
 *     tags: [Messaging]
 *     summary: List the caller's conversations
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: offset
 *         schema: { type: integer, default: 0 }
 *     responses:
 *       200: { description: Conversations retrieved }
 *       401: { description: Missing or invalid token }
 */
messagingRouter.get('/conversations', controller.listConversations);

/**
 * @openapi
 * /messages/conversations/get-or-create:
 *   post:
 *     tags: [Messaging]
 *     summary: Get the existing conversation with a user, or create one
 *     description: >
 *       Backend-mediated. Requires an ACCEPTED interest between the two users
 *       (the same mutual-match rule established in Checkpoint 4C). A DB unique
 *       index on conversations.pair_key guarantees at most one conversation per
 *       pair even under concurrent requests.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [profileId]
 *             properties:
 *               profileId: { type: string, format: uuid }
 *     responses:
 *       200: { description: Conversation ready }
 *       400: { description: Cannot start a conversation with yourself }
 *       403: { description: No accepted mutual interest, or the user is blocked }
 */
messagingRouter.post('/conversations/get-or-create', controller.getOrCreateConversation);

/**
 * @openapi
 * /messages/conversations/{id}:
 *   delete:
 *     tags: [Messaging]
 *     summary: Archive a conversation for the caller
 *     description: >
 *       Implemented as a per-participant archive rather than a hard delete —
 *       the schema models archiving per participant, and deleting would
 *       destroy the other participant's copy of a shared conversation.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Conversation archived }
 *       404: { description: Conversation not found or caller is not a participant }
 */
messagingRouter.delete('/conversations/:id', controller.archiveConversation);

/**
 * @openapi
 * /messages/{conversationId}/voice-upload-url:
 *   post:
 *     tags: [Messaging]
 *     summary: Create a signed upload URL for a voice message
 *     description: >
 *       Returns a scoped storage key under the sender's own folder plus a
 *       signed upload URL for the private voice-messages bucket. The client
 *       uploads directly to storage, then sends the returned storageKey as
 *       the `url` field of a VOICE message.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       201: { description: Upload URL created }
 *       404: { description: Conversation not found or caller is not a participant }
 */
messagingRouter.post('/:conversationId/voice-upload-url', controller.createVoiceUploadUrl);

/**
 * @openapi
 * /messages/{conversationId}:
 *   get:
 *     tags: [Messaging]
 *     summary: Fetch messages in a conversation (newest-first, cursor-paginated)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 30 }
 *       - in: query
 *         name: cursor
 *         schema: { type: string }
 *     responses:
 *       200: { description: Messages retrieved }
 *       404: { description: Conversation not found or caller is not a participant }
 *   post:
 *     tags: [Messaging]
 *     summary: Send a message
 *     description: >
 *       senderId is always derived from the verified JWT; any senderId in the
 *       request body is ignored. TEXT content passes server-side moderation
 *       (contact-info/link/payment sharing is rejected). VOICE requires a
 *       storage key under the sender's own folder.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: conversationId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type: { type: string, enum: [TEXT, VOICE], default: TEXT }
 *               content: { type: string, maxLength: 4000 }
 *               url: { type: string, description: "Storage key for VOICE, must start with the sender's user id" }
 *               durationMs: { type: integer }
 *     responses:
 *       201: { description: Message sent }
 *       400: { description: Validation or moderation rejection }
 *       403: { description: No accepted mutual interest, blocked, or foreign voice key }
 *       404: { description: Conversation not found or caller is not a participant }
 */
messagingRouter.get('/:conversationId', controller.listMessages);
messagingRouter.post('/:conversationId', controller.sendMessage);

/**
 * @openapi
 * /messages/{id}/read:
 *   patch:
 *     tags: [Messaging]
 *     summary: Mark a received message as read and clear the caller's unread count
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Message marked as read }
 *       400: { description: Cannot mark your own message as read }
 *       404: { description: Message not found or caller is not a participant }
 */
messagingRouter.patch('/:id/read', controller.markMessageRead);

/**
 * @openapi
 * /messages/{id}/voice-url:
 *   get:
 *     tags: [Messaging]
 *     summary: Create a short-lived signed playback URL for a voice message
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Playback URL created }
 *       404: { description: Voice message not found or caller is not a participant }
 */
messagingRouter.get('/:id/voice-url', controller.createVoicePlaybackUrl);

/**
 * @openapi
 * /messages/{userId}/block:
 *   post:
 *     tags: [Messaging]
 *     summary: Block a user from messaging
 *     description: >
 *       Sets the existing interests row to BLOCKED — reuses the single
 *       relationship model rather than introducing a second one.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: User blocked }
 *       400: { description: Cannot block yourself }
 *       404: { description: No relationship exists with this user }
 */
messagingRouter.post('/:userId/block', controller.blockUser);
