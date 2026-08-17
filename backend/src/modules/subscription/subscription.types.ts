/** Exact enum from the DB CHECK constraint (migration 20260812000700). */
export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'PAUSED';

export type BillingCycle = 'MONTHLY' | 'QUARTERLY' | 'YEARLY';

/** SUB.001 response item. */
export interface SubscriptionPlanResponse {
  id: string;
  name: 'FREE' | 'GOLD' | 'PLATINUM' | string; // DB column has no CHECK on name — documented as an app-level expectation, not enforced
  priceMonthly: number | null;
  priceQuarterly: number | null;
  priceYearly: number | null;
  features: string[];
  maxInterestsPerDay: number | null;
  directMessaging: boolean;
  profileBoost: boolean;
}

/** SUB.002 response — 'NONE' is an app-level addition for "never subscribed", not a DB status value. */
export interface SubscriptionResponse {
  id: string;
  userId: string;
  planId: string;
  startDate: string;
  expiryDate: string | null;
  autoRenew: boolean;
  status: SubscriptionStatus | 'NONE';
  nextBillingDate: string | null;
}

/** SUB.003 response. */
export interface UpgradeResponse {
  success: boolean;
  paymentUrl: string;
}

/** SUB.004 response. */
export interface CancelResponse {
  success: boolean;
  effectiveDate: string;
}
