import { SubscriptionPlanRow, SubscriptionRow } from '../../repositories/subscription.repository';
import { SubscriptionPlanResponse, SubscriptionResponse, SubscriptionStatus } from './subscription.types';

export function toPlanResponse(row: SubscriptionPlanRow): SubscriptionPlanResponse {
  return {
    id: row.id,
    name: row.name,
    priceMonthly: row.price_monthly,
    priceQuarterly: row.price_quarterly,
    priceYearly: row.price_yearly,
    features: row.features ?? [],
    maxInterestsPerDay: row.max_interests_per_day,
    directMessaging: row.direct_messaging,
    profileBoost: row.profile_boost,
  };
}

export function toSubscriptionResponse(row: SubscriptionRow): SubscriptionResponse {
  return {
    id: row.id,
    userId: row.user_id,
    planId: row.plan_id,
    startDate: row.start_date,
    expiryDate: row.expiry_date,
    autoRenew: row.auto_renew,
    status: row.status as SubscriptionStatus,
    nextBillingDate: row.renewal_date,
  };
}

/**
 * Server-authoritative price lookup (Checkpoint 4I) — the ONLY place a
 * payable amount is derived. Never accepts an amount/price from the client;
 * always reads subscription_plans.price_monthly/quarterly/yearly. Returns
 * null if the plan has no price configured for the requested cycle (e.g. a
 * plan missing a quarterly price) rather than silently falling back to a
 * different cycle's price.
 */
export function pickAmountForCycle(plan: SubscriptionPlanRow, billingCycle: string): number | null {
  switch (billingCycle) {
    case 'MONTHLY':
      return plan.price_monthly;
    case 'QUARTERLY':
      return plan.price_quarterly;
    case 'YEARLY':
      return plan.price_yearly;
    default:
      return null;
  }
}

const todayISO = (): string => new Date().toISOString().slice(0, 10);

/**
 * Server-authoritative entitlement rule (instruction #4/#11):
 *   ACTIVE                                    -> entitled
 *   CANCELLED, expiry_date still in the future -> entitled (grace period —
 *     inferred from the schema, which keeps expiry_date on a cancelled row
 *     instead of nulling it; NOT an explicitly documented business rule.
 *     Flagged in the checkpoint report for product confirmation.)
 *   CANCELLED, expiry_date passed / EXPIRED / PAUSED -> not entitled
 *
 * Never trusts a frontend isPremium/plan/subscriptionTier value — this is
 * computed here, from persisted DB state, every time it's needed.
 */
export function isEntitled(row: { status: string; expiry_date: string | null } | null | undefined): boolean {
  if (!row) return false;
  // ACTIVE alone is not sufficient: no cron/renewal system exists to flip a
  // past-expiry row to EXPIRED promptly (only a lazy, read-triggered flip on
  // the owner's own /subscriptions/me — see subscription.service.ts). A
  // stale ACTIVE row whose expiry_date has already passed must not grant
  // entitlement just because nothing has rewritten its status column yet.
  if (row.status === 'ACTIVE') {
    // No expiry_date at all (e.g. a plan with no fixed term) -> entitled.
    return !row.expiry_date || row.expiry_date >= todayISO();
  }
  if (row.status === 'CANCELLED') {
    // Grace period only applies if there IS a known period end still in the
    // future — a cancelled row with no expiry_date is not entitled (safer
    // default than indefinite access with nothing bounding it).
    return Boolean(row.expiry_date) && row.expiry_date! >= todayISO();
  }
  return false;
}
