/**
 * PAY.001's documented response includes `clientSecret` — a Stripe
 * PaymentIntent concept with no Razorpay equivalent. Razorpay Checkout only
 * needs orderId + keyId + amount + currency. Mapped clientSecret = orderId
 * (documented here, not silently invented) so the response shape still
 * matches docs/API-REQUIREMENTS.md exactly.
 */
export interface CreatePaymentIntentResponse {
  clientSecret: string;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

/** PAY.002 response. */
export interface ConfirmPaymentResponse {
  success: boolean;
  transactionId: string;
}
