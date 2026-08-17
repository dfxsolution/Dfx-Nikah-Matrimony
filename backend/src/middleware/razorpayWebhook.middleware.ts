import { NextFunction, Request, Response } from 'express';
import { AuthenticationError } from '../errors/AppError';
import { paymentGateway } from '../modules/subscription/subscription.provider';

/**
 * Purpose-specific authentication for the Razorpay webhook route (instruction
 * #19): NOT requireAuth (there is no user JWT — Razorpay itself is the
 * caller). Authenticity is established entirely by verifying the
 * X-Razorpay-Signature header against the RAW request body using the
 * configured webhook secret. This must run BEFORE the controller, and the
 * controller must never be reachable without passing this check — the route
 * is never left "unauthenticated and trusted" as the instruction explicitly
 * warns against.
 *
 * Requires `req.rawBody` (the exact bytes Razorpay signed) — populated by
 * express.json()'s `verify` callback in app.ts. HMAC signatures break if
 * verified against a re-serialized/parsed body instead of the original bytes.
 */
export function verifyRazorpayWebhook(req: Request, _res: Response, next: NextFunction): void {
  const signatureHeader = req.headers['x-razorpay-signature'];
  const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader;
  const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;

  if (!rawBody || !paymentGateway.verifyWebhookSignature(rawBody, signature)) {
    throw new AuthenticationError('Invalid webhook signature');
  }

  next();
}
