import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError } from '../../errors/AppError';
import * as service from './payment.service';
import { confirmPaymentSchema, createIntentSchema } from './payment.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const createIntent = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = createIntentSchema.parse(req.body);
  const result = await service.createPaymentIntent(authUser.accessToken, authUser.id, input);
  sendSuccess(res, 'Payment intent created', result, 201);
});

export const confirmPayment = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = confirmPaymentSchema.parse(req.body);
  const result = await service.confirmPayment(authUser.id, input);
  sendSuccess(res, 'Payment confirmed', result);
});

/**
 * Webhook — NOT gated by requireAuth (Razorpay calls this with no user JWT
 * at all). The verifyRazorpayWebhook middleware (payment.routes.ts) is what
 * actually authenticates the caller, via signature verification, before
 * this handler ever runs.
 */
export const razorpayWebhook = asyncHandler(async (req: Request, res: Response) => {
  await service.handleRazorpayWebhookEvent(req.body);
  // Always 200 once the signature was valid (checked upstream) — even for
  // an unrecognized event type or an unknown order — so Razorpay does not
  // retry-storm a webhook we deliberately chose to ignore.
  res.status(200).json({ success: true });
});
