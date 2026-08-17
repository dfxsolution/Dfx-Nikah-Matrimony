import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { verifyRazorpayWebhook } from '../../middleware/razorpayWebhook.middleware';
import * as controller from './payment.controller';

export const paymentRouter = Router();
export const paymentWebhookRouter = Router();

/**
 * @openapi
 * /payments/intent:
 *   post:
 *     tags: [Payments]
 *     summary: Create a Razorpay payment order (PAY.001)
 *     description: >
 *       Amount is ALWAYS derived server-side from subscription_plans for the
 *       requested plan+billingCycle — never trusts a client-supplied amount
 *       (none is even accepted). billingCycle is a required inventory
 *       clarification beyond the literal docs (a plan has separate monthly/
 *       quarterly/yearly prices). Returns 503 if no Razorpay credentials are
 *       configured — never a fabricated order.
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
 *               currency: { type: string, description: "Accepted for shape-compatibility; never used to decide the actual charge — see the checkpoint report's currency-ambiguity finding." }
 *     responses:
 *       201: { description: Order created }
 *       404: { description: Plan not found }
 *       409: { description: Caller already has an active subscription }
 *       503: { description: Payment gateway not configured }
 */
paymentRouter.post('/intent', requireAuth, controller.createIntent);

/**
 * @openapi
 * /payments/confirm:
 *   post:
 *     tags: [Payments]
 *     summary: Confirm a payment after the Razorpay Checkout callback (PAY.002)
 *     description: >
 *       Extended beyond the literal docs to require `signature`
 *       (razorpay_signature from Checkout) — verified server-side via HMAC
 *       against the order+payment id. A client asserting success with no
 *       signature is never trusted. Idempotent: confirming an
 *       already-activated payment (e.g. the webhook won the race) returns
 *       the same success response, never a duplicate subscription.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId, paymentId, signature]
 *             properties:
 *               orderId: { type: string }
 *               paymentId: { type: string }
 *               signature: { type: string }
 *     responses:
 *       200: { description: Payment confirmed, subscription activated }
 *       401: { description: Signature verification failed }
 *       404: { description: Payment not found (or belongs to another user — no existence leak) }
 *       409: { description: Payment already failed/cannot be confirmed }
 */
paymentRouter.post('/confirm', requireAuth, controller.confirmPayment);

/**
 * @openapi
 * /payments/webhook/razorpay:
 *   post:
 *     tags: [Payments]
 *     summary: Razorpay webhook (payment.captured / payment.failed)
 *     description: >
 *       NOT gated by requireAuth — Razorpay itself is the caller, with no
 *       user JWT. Authenticated instead via X-Razorpay-Signature, verified
 *       against the raw request body (verifyRazorpayWebhook middleware).
 *       An invalid signature is rejected before this route's business logic
 *       ever runs. Idempotent: a duplicate delivery of the same event never
 *       double-activates a subscription or duplicates a transaction.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object }
 *     responses:
 *       200: { description: Acknowledged (valid signature; event processed or intentionally ignored) }
 *       401: { description: Invalid or missing webhook signature }
 */
paymentWebhookRouter.post('/razorpay', verifyRazorpayWebhook, controller.razorpayWebhook);
