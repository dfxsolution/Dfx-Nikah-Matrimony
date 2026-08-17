import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Own reads use the caller's own client (RLS: "Users view own subscription").
 * Cross-user entitlement checks (Profile/Matching's isPremium) also use the
 * caller's own client, relying on the narrow "Members view subscription
 * status of visible profiles" policy (migration 20260813000100) — this
 * repository is the ONLY place that projects columns for that path, always
 * user_id/status/expiry_date alone, never plan_id/billing_cycle/
 * cancellation_reason/cancelled_by/auto_renew for another user's row.
 *
 * Cancellation and lazy-expiry writes use the service-role client — narrowly
 * scoped exceptions, see subscription.service.ts for why. No member-scoped
 * UPDATE policy exists on `subscriptions` at all (only "Admins update
 * subscriptions"); granting one would let a member's own RLS-scoped client
 * write ANY column on their row (plan_id, status, expiry_date, ...) since
 * RLS cannot restrict column-level access without a trigger. Using
 * service-role with a hardcoded field set is the safer choice here.
 */

export interface SubscriptionPlanRow {
  id: string;
  name: string;
  price_monthly: number | null;
  price_yearly: number | null;
  price_quarterly: number | null;
  features: string[];
  max_interests_per_day: number | null;
  direct_messaging: boolean;
  profile_boost: boolean;
  is_active: boolean;
}

export interface SubscriptionRow {
  id: string;
  user_id: string;
  plan_id: string;
  billing_cycle: string;
  status: string;
  start_date: string;
  expiry_date: string | null;
  renewal_date: string | null;
  auto_renew: boolean;
  is_trial: boolean;
  cancellation_reason: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  created_at: string;
}

export async function listActivePlans(client: SupabaseClient): Promise<SubscriptionPlanRow[]> {
  const { data, error } = await client
    .from('subscription_plans')
    .select('*')
    .eq('is_active', true)
    .order('price_monthly', { ascending: true, nullsFirst: true });
  if (error) throw error;
  return (data ?? []) as SubscriptionPlanRow[];
}

export async function findPlanById(client: SupabaseClient, planId: string): Promise<SubscriptionPlanRow | null> {
  const { data, error } = await client.from('subscription_plans').select('*').eq('id', planId).maybeSingle();
  if (error) throw error;
  return data as SubscriptionPlanRow | null;
}

/** The caller's own most-recent subscription row (full columns — it's their own data). */
export async function findLatestOwnSubscription(client: SupabaseClient, userId: string): Promise<SubscriptionRow | null> {
  const { data, error } = await client
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as SubscriptionRow | null;
}

/** Cross-user: status + expiry_date ONLY. Never call with select('*') for another user's row. */
export async function findEntitlementForUsers(
  client: SupabaseClient,
  userIds: string[],
): Promise<Map<string, { status: string; expiry_date: string | null }>> {
  if (userIds.length === 0) return new Map();
  const { data, error } = await client
    .from('subscriptions')
    .select('user_id, status, expiry_date, created_at')
    .in('user_id', userIds)
    .order('created_at', { ascending: false });
  if (error) throw error;

  const map = new Map<string, { status: string; expiry_date: string | null }>();
  for (const row of (data ?? []) as Array<{ user_id: string; status: string; expiry_date: string | null }>) {
    if (!map.has(row.user_id)) map.set(row.user_id, { status: row.status, expiry_date: row.expiry_date }); // first occurrence = latest (ORDER BY created_at DESC)
  }
  return map;
}

/**
 * Lazy expiry — no renewal/cron system exists yet (documented gap). Flips
 * ACTIVE -> EXPIRED only when the persisted expiry_date has actually passed,
 * and only for that exact row (optimistic-concurrency style WHERE clause:
 * status must still be ACTIVE). Returns null if nothing needed flipping.
 */
export async function expireIfPast(
  serviceClient: SupabaseClient,
  subscriptionId: string,
  userId: string,
  todayISO: string,
): Promise<SubscriptionRow | null> {
  const { data, error } = await serviceClient
    .from('subscriptions')
    .update({ status: 'EXPIRED' })
    .eq('id', subscriptionId)
    .eq('user_id', userId)
    .eq('status', 'ACTIVE')
    .lt('expiry_date', todayISO)
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data as SubscriptionRow | null;
}

/**
 * Narrowly-scoped cancellation write — touches exactly the cancellation
 * columns, never plan_id/amount/billing_cycle. The `.eq('status', 'ACTIVE')`
 * clause is both the business rule (only an ACTIVE subscription can be
 * cancelled) and the concurrency guard (two simultaneous cancel calls: only
 * one matches a row, the other gets null -> a clean 409).
 */
export async function cancelOwnSubscription(
  serviceClient: SupabaseClient,
  subscriptionId: string,
  userId: string,
  reason: string | null,
): Promise<SubscriptionRow | null> {
  const { data, error } = await serviceClient
    .from('subscriptions')
    .update({
      status: 'CANCELLED',
      cancelled_at: new Date().toISOString(),
      cancellation_reason: reason,
      cancelled_by: userId,
      auto_renew: false,
    })
    .eq('id', subscriptionId)
    .eq('user_id', userId)
    .eq('status', 'ACTIVE')
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data as SubscriptionRow | null;
}
