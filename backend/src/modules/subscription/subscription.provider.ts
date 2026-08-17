import crypto from 'crypto';
import Razorpay from 'razorpay';
import { env } from '../../config/env';

/**
 * Payment gateway abstraction (Checkpoint 4G, extended in 4I) — mirrors the
 * same honest, swappable-provider pattern used for identity verification's
 * LivenessProvider (Checkpoint 4F, verification.provider.ts).
 *
 * The approved payment architecture is:
 *   Razorpay -> payment order -> payment -> webhook -> server-side
 *   verification -> subscription activation.
 *
 * Two implementations:
 *   - NotConfiguredPaymentGateway: honestly reports unavailable/invalid.
 *     Active whenever RAZORPAY_KEY_ID/KEY_SECRET/WEBHOOK_SECRET are unset —
 *     which is the case in this environment (no real Razorpay sandbox
 *     credentials were available while building Checkpoint 4I; see
 *     docs/CHECKPOINT-4I-PAYMENTS.md §14).
 *   - RazorpayPaymentGateway: the real implementation, used only by the
 *     Payments module (payment.service.ts). subscription.service.ts's
 *     upgradePlan() (SUB.003) still only calls createOrder() with the
 *     original 4G shape and still treats {available:false} as 503 —
 *     unchanged behavior, unchanged tests. The real order/verify/webhook
 *     flow lives entirely under /payments/* (PAY.001/002 + webhook), per
 *     this checkpoint's explicit instruction not to scatter Razorpay-
 *     specific code through the Subscription module.
 */

export interface CreateOrderInput {
  amount: number; // decimal, e.g. 19.99 — provider converts to minor units internally
  currency: string;
  receipt: string; // opaque reference (a transaction id), never a client-supplied value
  notes?: Record<string, string>;
}

export interface CreateOrderResult {
  available: boolean;
  orderId?: string;
  keyId?: string; // Razorpay's PUBLIC key id — safe for the frontend to receive; the secret never leaves this file
  amount?: number;
  currency?: string;
}

export interface PaymentGatewayProvider {
  isConfigured(): boolean;
  createOrder(input: CreateOrderInput): Promise<CreateOrderResult>;
  /** Pure, synchronous HMAC comparison — no network call. Used for PAY.002 (Checkout-flow confirmation). */
  verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean;
  /** Verifies Razorpay's X-Razorpay-Signature header against the RAW request body (must be the exact bytes Razorpay signed). */
  verifyWebhookSignature(rawBody: Buffer, signatureHeader: string | undefined): boolean;
}

export class NotConfiguredPaymentGateway implements PaymentGatewayProvider {
  isConfigured(): boolean {
    return false;
  }
  async createOrder(_input: CreateOrderInput): Promise<CreateOrderResult> {
    return { available: false };
  }
  verifyPaymentSignature(): boolean {
    return false; // never honestly "valid" when there is no real secret to verify against
  }
  verifyWebhookSignature(): boolean {
    return false;
  }
}

export class RazorpayPaymentGateway implements PaymentGatewayProvider {
  private readonly client: Razorpay;

  constructor(
    private readonly keyId: string,
    private readonly keySecret: string,
    private readonly webhookSecret: string,
  ) {
    this.client = new Razorpay({ key_id: keyId, key_secret: keySecret });
  }

  isConfigured(): boolean {
    return true;
  }

  async createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
    // Razorpay amounts are integer minor units (paise/cents) — Math.round
    // guards against floating-point drift on values like 19.99 * 100.
    const amountMinorUnits = Math.round(input.amount * 100);
    const order = await this.client.orders.create({
      amount: amountMinorUnits,
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes,
    });
    return { available: true, orderId: order.id, keyId: this.keyId, amount: input.amount, currency: input.currency };
  }

  verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
    const expected = crypto.createHmac('sha256', this.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
    return timingSafeEqualHex(expected, signature);
  }

  verifyWebhookSignature(rawBody: Buffer, signatureHeader: string | undefined): boolean {
    if (!signatureHeader) return false;
    const expected = crypto.createHmac('sha256', this.webhookSecret).update(rawBody).digest('hex');
    return timingSafeEqualHex(expected, signatureHeader);
  }
}

/** Constant-time comparison — signature checks must never be short-circuited by string length/content, which would leak timing information. */
function timingSafeEqualHex(expectedHex: string, actualHex: string): boolean {
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = Buffer.from(actualHex, 'hex');
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function buildProvider(): PaymentGatewayProvider {
  if (env.razorpayKeyId && env.razorpayKeySecret && env.razorpayWebhookSecret) {
    return new RazorpayPaymentGateway(env.razorpayKeyId, env.razorpayKeySecret, env.razorpayWebhookSecret);
  }
  return new NotConfiguredPaymentGateway();
}

export const paymentGateway: PaymentGatewayProvider = buildProvider();
