import { Router } from 'express';
import { sendSuccess } from '../../utils/response';

export const healthRouter = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Liveness check
 *     responses:
 *       200:
 *         description: API is healthy
 */
healthRouter.get('/health', (_req, res) => {
  sendSuccess(res, 'API is healthy');
});
