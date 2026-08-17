/**
 * Real backend-backed Subscription API client (Stage 12).
 *
 * Calls the frozen Express `/subscriptions/*` contract exactly as documented
 * in backend/src/modules/subscription/*. SUB.003 (`/subscriptions/upgrade`)
 * is deliberately NOT included here — it always returns 503 and is excluded
 * from the frontend flow per the approved contract (Payments/PAY.001 is the
 * real checkout entry point instead).
 */

import { apiRequest } from '@/lib/api/httpClient';

export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'PAUSED' | 'NONE';
export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

/**
 * SUB.001 response item — exact shape from `subscription.types.ts::SubscriptionPlanResponse`.
 * `priceQuarterly` added Stage 12B (additive backend response correction).
 * No `isActive` field exists on this response (this endpoint only ever
 * returns active plans server-side) — do not invent one.
 */
export interface SubscriptionPlan {
  id: string;
  name: string;
  priceMonthly: number | null;
  priceQuarterly: number | null;
  priceYearly: number | null;
  features: string[];
  maxInterestsPerDay: number | null;
  directMessaging: boolean;
  profileBoost: boolean;
}

/** SUB.002 response. */
export interface MySubscription {
  id: string;
  userId: string;
  planId: string;
  startDate: string;
  expiryDate: string | null;
  autoRenew: boolean;
  status: SubscriptionStatus;
  nextBillingDate: string | null;
}

export const subscriptionApi = {
  /** SUB.001 — public, no auth required. */
  getPlans: () => apiRequest<SubscriptionPlan[]>('/subscriptions/plans', { method: 'GET' }),

  /** SUB.002 — own subscription only; backend derives userId from the JWT. */
  getMySubscription: (token: string) => apiRequest<MySubscription | null>('/subscriptions/me', { method: 'GET', token }),

  /** SUB.004 */
  cancel: (token: string, reason?: string) =>
    apiRequest<{ success: boolean; effectiveDate: string }>('/subscriptions/cancel', {
      method: 'POST',
      token,
      body: JSON.stringify(reason ? { reason } : {}),
    }),
};
