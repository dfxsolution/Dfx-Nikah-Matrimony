import { SupabaseClient } from '@supabase/supabase-js';
import { getAnonClient, getServiceRoleClient, getUserClient } from '../../config/supabase';
import { AppError, ConflictError, NotFoundError, ValidationError } from '../../errors/AppError';
import * as repo from '../../repositories/subscription.repository';
import { isEntitled, toPlanResponse, toSubscriptionResponse } from './subscription.mapper';
import { CancelInput, UpgradeInput } from './subscription.validation';
import { CancelResponse, SubscriptionPlanResponse, SubscriptionResponse, UpgradeResponse } from './subscription.types';

const todayISO = (): string => new Date().toISOString().slice(0, 10);

/** SUB.001 — public, no auth. Uses the anon client deliberately (RLS: "Anyone view plans"). */
export async function getPlans(): Promise<SubscriptionPlanResponse[]> {
  const rows = await repo.listActivePlans(getAnonClient());
  return rows.map(toPlanResponse);
}

/** SUB.002 — the caller's own subscription, never trusts a userId from the request. */
export async function getMySubscription(accessToken: string, userId: string): Promise<SubscriptionResponse | null> {
  const client = getUserClient(accessToken);
  let row = await repo.findLatestOwnSubscription(client, userId);
  if (!row) return null; // no subscription row at all -> caller treats this as FREE/no entitlement

  if (row.status === 'ACTIVE' && row.expiry_date && row.expiry_date < todayISO()) {
    // Lazy expiry — see repository comment. Re-read the flipped row if the update matched.
    const expired = await repo.expireIfPast(getServiceRoleClient(), row.id, userId, todayISO());
    if (expired) row = expired;
  }

  return toSubscriptionResponse(row);
}

/**
 * SUB.003 — validates the plan/billing cycle, then ALWAYS reports the
 * payment gateway as unavailable (503), regardless of whether Razorpay is
 * actually configured (see subscription.provider.ts / Checkpoint 4I).
 *
 * Reason, documented rather than silently decided: SUB.003's own documented
 * response shape is `{success, paymentUrl}` — a redirect-URL model that
 * does not fit Razorpay's Checkout flow (which needs an orderId+keyId
 * returned to the frontend to open a JS modal, not a URL to redirect to).
 * The REAL, working order/verify/webhook/activation flow was built this
 * checkpoint entirely under the Payments module (`POST /payments/intent` /
 * `POST /payments/confirm` — PAY.001/002), which the frontend should
 * actually be wired to. Changing THIS endpoint's contract to match would be
 * an unrequested redesign of an already-approved 4G endpoint; flagged in
 * the checkpoint report instead. `paymentSuccess: true` from a client is
 * never accepted anywhere in this module; there is no such field.
 */
export async function upgradePlan(accessToken: string, userId: string, input: UpgradeInput): Promise<UpgradeResponse> {
  const client = getUserClient(accessToken);

  const plan = await repo.findPlanById(client, input.planId);
  if (!plan || !plan.is_active) {
    throw new NotFoundError('Plan not found');
  }
  if (plan.name === 'FREE') {
    throw new ValidationError('Cannot upgrade to the FREE plan');
  }

  throw new AppError(
    'This endpoint does not support Razorpay Checkout. Use POST /api/v1/payments/intent instead.',
    503,
    'PAYMENT_GATEWAY_NOT_CONFIGURED',
  );
}

/**
 * SUB.004 — cancellation business rule: CANCELLATION AT PERIOD END,
 * confirmed by product owner 2026-08-13 (Checkpoint 4G approval). status
 * becomes CANCELLED and auto_renew turns off immediately; premium
 * entitlement remains available until expiry_date (isEntitled() in
 * subscription.mapper.ts grants this grace period). Access is never
 * immediately removed on cancellation while expiry_date is still in the
 * future.
 */
export async function cancelSubscription(accessToken: string, userId: string, input: CancelInput): Promise<CancelResponse> {
  const client = getUserClient(accessToken);
  const row = await repo.findLatestOwnSubscription(client, userId);

  if (!row || row.status !== 'ACTIVE') {
    throw new ConflictError('No active subscription to cancel');
  }

  // Service-role is used here ONLY because no member-scoped UPDATE policy
  // exists on `subscriptions` (see repository header comment) — the write
  // itself is narrowly scoped to cancellation columns and re-checks
  // ownership + status in its WHERE clause even though service-role bypasses
  // RLS, as defense in depth.
  const updated = await repo.cancelOwnSubscription(getServiceRoleClient(), row.id, userId, input.reason ?? null);
  if (!updated) {
    throw new ConflictError('This subscription was already changed — please retry');
  }

  return { success: true, effectiveDate: updated.expiry_date ?? updated.cancelled_at ?? new Date().toISOString() };
}

/**
 * Shared entitlement primitive for Profile/Matching's `isPremium` field
 * (instruction #18) — replaces the hardcoded-false placeholder used since
 * Checkpoint 4B. Callers pass their OWN already-scoped client (never
 * service-role) so the "visible profiles" RLS policy still governs which
 * other users' rows are even reachable; this function only decides columns.
 * Never trusts a client-supplied isPremium/plan/subscriptionTier value —
 * this is the only place that value is computed.
 */
export async function getEntitlementForUsers(client: SupabaseClient, userIds: string[]): Promise<Map<string, boolean>> {
  const entitlementRows = await repo.findEntitlementForUsers(client, userIds);
  const result = new Map<string, boolean>();
  for (const userId of userIds) {
    result.set(userId, isEntitled(entitlementRows.get(userId)));
  }
  return result;
}
