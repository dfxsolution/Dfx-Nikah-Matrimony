import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import * as controller from './matching.controller';

export const matchingRouter = Router();

matchingRouter.use(requireAuth);

/**
 * @openapi
 * /matches/feed:
 *   get:
 *     tags: [Matching]
 *     summary: Paginated, filtered discovery feed
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: cursor
 *         schema: { type: string }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: verifiedOnly
 *         schema: { type: boolean }
 *       - in: query
 *         name: minAge
 *         schema: { type: integer }
 *       - in: query
 *         name: maxAge
 *         schema: { type: integer }
 *       - in: query
 *         name: sect
 *         schema: { type: string }
 *       - in: query
 *         name: practice
 *         schema: { type: string }
 *       - in: query
 *         name: location
 *         schema: { type: string }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [best, active, newest] }
 *     responses:
 *       200: { description: Feed retrieved }
 *       400: { description: Caller has not completed their basic profile yet }
 */
matchingRouter.get('/feed', controller.getFeed);

/**
 * @openapi
 * /matches/recommendations:
 *   get:
 *     tags: [Matching]
 *     summary: Top-N recommended profiles (placeholder heuristic, not AI)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 5 }
 *     responses:
 *       200: { description: Recommendations retrieved }
 */
matchingRouter.get('/recommendations', controller.getRecommendations);

/**
 * @openapi
 * /matches/{id}:
 *   get:
 *     tags: [Matching]
 *     summary: Detailed profile view of a specific candidate
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Match detail retrieved }
 *       404: { description: Profile not found or not visible to the caller }
 */
matchingRouter.get('/:id', controller.getMatchDetail);
