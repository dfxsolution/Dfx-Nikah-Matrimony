import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Member listing/detail reads use the admin's OWN client, against the
 * `admin_member_directory` VIEW (migration 20260813001000,
 * `security_invoker = true`) — RLS on the underlying users/user_profiles/
 * subscriptions/subscription_plans/verification_documents tables is what
 * actually restricts rows; this repository never uses service-role for
 * reads. A member calling this same view directly (bypassing the app
 * entirely) would see only their own row, same as always.
 *
 * The status-change WRITE (updateMemberStatus) uses service-role — see
 * admin.service.ts for why: no member/admin-scoped UPDATE policy exists on
 * `users` at all, and granting one broadly would let an admin modify ANY
 * column (email, auth_method, ...) via a direct PostgREST call bypassing
 * this service's field allowlist. Service-role, narrowly scoped to
 * account_status (+ is_deleted/deleted_at only for the DELETED transition),
 * is the safer choice, mirroring the same pattern already used for
 * Checkpoint 4G's subscription cancellation.
 */

export interface AdminMemberDirectoryRow {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  account_status: string;
  created_at: string;
  gender: string | null;
  date_of_birth: string | null;
  city: string | null;
  country: string | null;
  profession: string | null;
  education_level: string | null;
  plan_name: string | null;
  subscription_status: string | null;
  verification_status: string | null;
}

export interface MemberListFilters {
  gender?: string;
  status?: string;
  tier?: string;
  searchQuery?: string;
  page: number;
  pageSize: number;
}

export async function listMembers(
  client: SupabaseClient,
  filters: MemberListFilters,
): Promise<{ rows: AdminMemberDirectoryRow[]; total: number }> {
  let query = client.from('admin_member_directory').select('*', { count: 'exact' });

  if (filters.gender) query = query.eq('gender', filters.gender);
  if (filters.status) query = query.eq('account_status', filters.status);
  if (filters.tier) query = query.eq('plan_name', filters.tier);
  if (filters.searchQuery) {
    const term = `%${filters.searchQuery.replace(/[%,]/g, '')}%`; // strip characters that would break the .or() filter syntax
    query = query.or(`first_name.ilike.${term},last_name.ilike.${term},email.ilike.${term}`);
  }

  const offset = (filters.page - 1) * filters.pageSize;
  query = query.order('created_at', { ascending: false }).range(offset, offset + filters.pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: (data ?? []) as AdminMemberDirectoryRow[], total: count ?? 0 };
}

export async function findMemberDirectoryRow(client: SupabaseClient, userId: string): Promise<AdminMemberDirectoryRow | null> {
  const { data, error } = await client.from('admin_member_directory').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data as AdminMemberDirectoryRow | null;
}

/** Minimal read used only to check the current status before writing (never select('*') for this). */
export async function findMemberAccountStatus(client: SupabaseClient, userId: string): Promise<{ id: string; account_status: string } | null> {
  const { data, error } = await client.from('users').select('id, account_status').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data as { id: string; account_status: string } | null;
}

export async function updateMemberStatus(
  serviceClient: SupabaseClient,
  userId: string,
  status: string,
): Promise<{ id: string; account_status: string } | null> {
  const fields: Record<string, unknown> = { account_status: status };
  if (status === 'DELETED') {
    fields.is_deleted = true;
    fields.deleted_at = new Date().toISOString();
  }
  const { data, error } = await serviceClient.from('users').update(fields).eq('id', userId).select('id, account_status').maybeSingle();
  if (error) throw error;
  return data as { id: string; account_status: string } | null;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  subscription_id: string | null;
  amount: number;
  currency: string;
  payment_gateway: string;
  gateway_transaction_id: string | null;
  status: string;
  description: string | null;
  created_at: string;
}

export async function listTransactions(
  client: SupabaseClient,
  filters: { status?: string; page: number; pageSize: number },
): Promise<{ rows: TransactionRow[]; total: number }> {
  let query = client
    .from('transactions')
    .select('id, user_id, subscription_id, amount, currency, payment_gateway, gateway_transaction_id, status, description, created_at', {
      count: 'exact',
    });

  if (filters.status) query = query.eq('status', filters.status);

  const offset = (filters.page - 1) * filters.pageSize;
  query = query.order('created_at', { ascending: false }).range(offset, offset + filters.pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: (data ?? []) as TransactionRow[], total: count ?? 0 };
}

/** Batch lookup of plan names for a set of subscription ids (never full subscription rows for this purpose). */
export async function findPlanNamesForSubscriptions(client: SupabaseClient, subscriptionIds: string[]): Promise<Map<string, string>> {
  if (subscriptionIds.length === 0) return new Map();
  const { data, error } = await client.from('subscriptions').select('id, plan_id, subscription_plans(name)').in('id', subscriptionIds);
  if (error) throw error;
  const map = new Map<string, string>();
  for (const row of (data ?? []) as Array<{ id: string; subscription_plans: { name: string } | { name: string }[] | null }>) {
    const plan = Array.isArray(row.subscription_plans) ? row.subscription_plans[0] : row.subscription_plans;
    if (plan?.name) map.set(row.id, plan.name);
  }
  return map;
}

export interface AuditLogRow {
  id: string;
  admin_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  old_value: unknown;
  new_value: unknown;
  ip_address: string | null;
  created_at: string;
}

export async function listAuditLogs(
  client: SupabaseClient,
  filters: { action?: string; page: number; pageSize: number },
): Promise<{ rows: AuditLogRow[]; total: number }> {
  let query = client
    .from('audit_logs')
    .select('id, admin_id, action, entity_type, entity_id, old_value, new_value, ip_address, created_at', { count: 'exact' });

  if (filters.action) query = query.eq('action', filters.action);

  const offset = (filters.page - 1) * filters.pageSize;
  query = query.order('created_at', { ascending: false }).range(offset, offset + filters.pageSize - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: (data ?? []) as AuditLogRow[], total: count ?? 0 };
}
