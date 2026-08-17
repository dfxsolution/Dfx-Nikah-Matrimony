import { z } from 'zod';

/**
 * PAY.001's documented request is `{planId, currency}` — missing
 * `billingCycle` entirely, which is structurally required (a plan has up to
 * 3 different prices, one per cycle) and cannot be inferred. Extended here
 * as a necessary, explicitly-flagged inventory clarification, the same way
 * 4G's upgrade endpoint already required it. Client-supplied `currency` is
 * accepted for shape-compatibility but never trusted for pricing — see
 * payment.service.ts / the checkpoint report §12 for the currency ambiguity
 * finding.
 */
export const createIntentSchema = z.object({
  planId: z.string().uuid(),
  billingCycle: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']),
  currency: z.string().length(3).optional(),
});

/**
 * PAY.002's documented request is `{paymentId, orderId}` — no signature
 * field. Implementing it exactly as documented would mean activating a
 * subscription from two client-supplied strings with no cryptographic
 * verification, which directly contradicts this checkpoint's explicit
 * "Payment Verification" requirement. Extended to require `signature`
 * (Razorpay Checkout's `razorpay_signature`) — flagged as a necessary,
 * security-driven deviation from the literal docs, not a silent addition.
 */
export const confirmPaymentSchema = z.object({
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().min(1),
});

export type CreateIntentInput = z.infer<typeof createIntentSchema>;
export type ConfirmPaymentInput = z.infer<typeof confirmPaymentSchema>;
