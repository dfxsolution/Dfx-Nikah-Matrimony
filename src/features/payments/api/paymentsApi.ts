/**
 * Real backend-backed Payments API client (Stage 12) — the canonical
 * checkout entry point: PAY.001 (`/payments/intent`) → Razorpay Checkout →
 * PAY.002 (`/payments/confirm`). SUB.003 (`/subscriptions/upgrade`) is
 * deliberately never called here — it is excluded from the frontend flow
 * per the approved backend contract.
 *
 * Amount/currency are never sent by the client — the backend always derives
 * them server-side from `subscription_plans`. This client never fabricates
 * a successful payment; a 503 here means the gateway genuinely isn't
 * configured and must be shown to the user as such, not swallowed.
 */

import { apiRequest } from '@/lib/api/httpClient';
import { BillingCycle } from '@/features/subscription/api/subscriptionApi';

export interface CreateIntentInput {
  planId: string;
  billingCycle: BillingCycle;
}

/** PAY.001 response. `clientSecret` has no Razorpay meaning (mapped to orderId server-side); Checkout needs orderId + keyId. */
export interface CreatePaymentIntentResponse {
  clientSecret: string;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface ConfirmPaymentInput {
  orderId: string;
  paymentId: string;
  signature: string;
}

export interface ConfirmPaymentResponse {
  success: boolean;
  transactionId: string;
}

export const paymentsApi = {
  createIntent: (token: string, input: CreateIntentInput) =>
    apiRequest<CreatePaymentIntentResponse>('/payments/intent', {
      method: 'POST',
      token,
      body: JSON.stringify(input),
    }),

  confirmPayment: (token: string, input: ConfirmPaymentInput) =>
    apiRequest<ConfirmPaymentResponse>('/payments/confirm', {
      method: 'POST',
      token,
      body: JSON.stringify(input),
    }),
};
