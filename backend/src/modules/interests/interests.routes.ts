import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import * as controller from './interests.controller';

export const interestsRouter = Router();
export const relationshipsRouter = Router();

interestsRouter.use(requireAuth);
relationshipsRouter.use(requireAuth);

/**
 * @openapi
 * /interests/send:
 *   post:
 *     tags: [Interests]
 *     summary: Send a match interest to another user
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [targetUserId]
 *             properties:
 *               targetUserId: { type: string, format: uuid }
 *     responses:
 *       201: { description: Interest sent (or mutual match if the reverse interest already existed) }
 *       400: { description: Cannot send an interest to yourself }
 *       404: { description: Target profile not found or not visible to the caller }
 *       409: { description: Interest already sent, or already matched }
 */
interestsRouter.post('/send', controller.sendInterest);

/**
 * @openapi
 * /interests/{id}/accept:
 *   post:
 *     tags: [Interests]
 *     summary: Accept an incoming interest
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: "Interest accepted. conversationId is null — Messaging is a separate checkpoint." }
 *       403: { description: Only the recipient can accept }
 *       404: { description: Interest not found }
 *       409: { description: Interest is not pending }
 */
interestsRouter.post('/:id/accept', controller.acceptInterest);

/**
 * @openapi
 * /interests/{id}/reject:
 *   delete:
 *     tags: [Interests]
 *     summary: Reject an incoming interest
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Interest rejected }
 *       403: { description: Only the recipient can reject }
 *       404: { description: Interest not found }
 *       409: { description: Interest is not pending }
 */
interestsRouter.delete('/:id/reject', controller.rejectInterest);

/**
 * @openapi
 * /interests/{id}/withdraw:
 *   delete:
 *     tags: [Interests]
 *     summary: >
 *       Withdraw a sent interest. NOT in docs/API-REQUIREMENTS.md — added to
 *       address a real, already-wired frontend flow
 *       (src/hooks/useMatchActions.ts) found missing from the API inventory
 *       during the Checkpoint 4C pre-coding audit.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Interest withdrawn }
 *       403: { description: Only the sender can withdraw }
 *       404: { description: Interest not found }
 *       409: { description: Only a pending interest can be withdrawn }
 */
interestsRouter.delete('/:id/withdraw', controller.withdrawInterest);

/**
 * @openapi
 * /interests/{id}/shortlist:
 *   post:
 *     tags: [Interests]
 *     summary: Add/remove an interest from the sender's shortlist
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [action]
 *             properties:
 *               action: { type: string, enum: [add, remove] }
 *     responses:
 *       200: { description: Shortlist updated }
 *       403: { description: Only the sender can shortlist their own sent interest }
 *       404: { description: Interest not found }
 */
interestsRouter.post('/:id/shortlist', controller.toggleShortlist);

/**
 * @openapi
 * /relationships/{userId}:
 *   get:
 *     tags: [Interests]
 *     summary: Check relationship status with another user
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Relationship status retrieved }
 *       400: { description: Cannot check relationship status with yourself }
 */
relationshipsRouter.get('/:userId', controller.getRelationshipStatus);
