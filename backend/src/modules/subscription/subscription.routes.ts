import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import * as controller from './subscription.controller';

export const subscriptionRouter = Router();

/**
 * @openapi
 * /subscriptions/plans:
 *   get:
 *     tags: [Subscriptions]
 *     summary: List active subscription plans (SUB.001)
 *     description: Public — no authentication required. Source of truth is subscription_plans; nothing is hardcoded in this route.
 *     responses:
 *       200: { description: Plans retrieved }
 */
subscriptionRouter.get('/plans', controller.getPlans);

subscriptionRouter.use(requireAuth);

/**
 * @openapi
 * /subscriptions/me:
 *   get:
 *     tags: [Subscriptions]
 *     summary: Get the caller's own current subscription (SUB.002)
 *     description: >
 *       Server-authoritative — an ACTIVE subscription whose persisted
 *       expiry_date has passed is lazily flipped to EXPIRED on read (no
 *       cron/renewal system exists yet). Returns null if the caller has no
 *       subscription row at all.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Subscription retrieved (data may be null) }
 */
subscriptionRouter.get('/me', controller.getMySubscription);

/**
 * @openapi
 * /subscriptions/upgrade:
 *   post:
 *     tags: [Subscriptions]
 *     summary: Begin a plan upgrade (SUB.003)
 *     description: >
 *       Payments are NOT implemented in this checkpoint — no Razorpay/Stripe
 *       integration exists. This validates the plan/billing cycle and returns
 *       503 PAYMENT_GATEWAY_NOT_CONFIGURED rather than fabricating a
 *       paymentUrl or activating a subscription. `paymentSuccess: true` from
 *       a client is never accepted anywhere in this module.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [planId, billingCycle]
 *             properties:
 *               planId: { type: string, format: uuid }
 *               billingCycle: { type: string, enum: [MONTHLY, QUARTERLY, YEARLY] }
 *     responses:
 *       200: { description: Upgrade order created (unreachable until a payment gateway is configured) }
 *       404: { description: Plan not found }
 *       503: { description: Payment gateway not configured }
 */
subscriptionRouter.post('/upgrade', controller.upgrade);

/**
 * @openapi
 * /subscriptions/cancel:
 *   post:
 *     tags: [Subscriptions]
 *     summary: Cancel the caller's own active subscription (SUB.004)
 *     description: >
 *       Access continues until expiry_date (inferred from the schema — see
 *       subscription.service.ts; flagged as a decision needing product
 *       confirmation). auto_renew is turned off immediately. Never trusts a
 *       userId/subscriptionId from the request body — the caller's own most
 *       recent subscription is looked up server-side.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason: { type: string }
 *     responses:
 *       200: { description: Subscription cancelled }
 *       409: { description: No active subscription to cancel, or a concurrent change won the race }
 */
subscriptionRouter.post('/cancel', controller.cancel);
