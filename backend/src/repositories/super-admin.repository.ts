import { SupabaseClient } from '@supabase/supabase-js';

/**
 * admin_users / feature_flags / business_settings all have a permissive
 * SUPER_ADMIN RLS policy ("... manages ...", FOR ALL) — the caller's OWN
 * client, already confirmed SUPER_ADMIN via requireScope, can read AND
 * write these directly. Service-role is used in ONE place only in this
 * module (updateUserRoleScope) — see its own comment for why.
 */

export interface AdminUserRow {
  id: string;
  user_id: string;
  admin_role: string;
  admin_title: string | null;
  assigned_at: string;
  assigned_by: string | null;
  is_active: boolean;
  last_active_at: string | null;
  updated_at: string;
}

export async function listAdmins(client: SupabaseClient, page: number, pageSize: number): Promise<{ rows: AdminUserRow[]; total: number }> {
  const offset = (page - 1) * pageSize;
  const { data, error, count } = await client
    .from('admin_users')
    .select('*', { count: 'exact' })
    .order('assigned_at', { ascending: false })
    .range(offset, offset + pageSize - 1);
  if (error) throw error;
  return { rows: (data ?? []) as AdminUserRow[], total: count ?? 0 };
}

export async function findAdminById(client: SupabaseClient, id: string): Promise<AdminUserRow | null> {
  const { data, error } = await client.from('admin_users').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as AdminUserRow | null;
}

export async function findAdminByUserId(client: SupabaseClient, userId: string): Promise<AdminUserRow | null> {
  const { data, error } = await client.from('admin_users').select('*').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data as AdminUserRow | null;
}

export async function insertAdmin(
  client: SupabaseClient,
  fields: { user_id: string; admin_role: string; admin_title: string | null; assigned_by: string },
): Promise<AdminUserRow> {
  const { data, error } = await client.from('admin_users').insert(fields).select('*').single();
  if (error) throw error;
  return data as AdminUserRow;
}

export async function updateAdmin(client: SupabaseClient, id: string, fields: Record<string, unknown>): Promise<AdminUserRow | null> {
  const { data, error } = await client.from('admin_users').update(fields).eq('id', id).select('*').maybeSingle();
  if (error) throw error;
  return data as AdminUserRow | null;
}

/**
 * Used for the last-super-admin safety check — never let the platform lose
 * every EFFECTIVE SUPER_ADMIN. Deliberately counts `user_roles.scope`
 * (the actual authorization source every requireScope() check evaluates),
 * not `admin_users.admin_role` — the two can diverge: a SUPER_ADMIN can
 * exist with scope-only provisioning and no admin_users row at all (the
 * same bootstrap pattern this codebase's own tests use for the very first
 * admin, mirroring how a real initial-admin provisioning script would
 * work), and counting admin_users rows alone would under-count them,
 * causing a false "you're the last one" block. A user IS excluded from the
 * count if they have an admin_users row explicitly marked is_active=false
 * (a real, tracked deactivation) — `user_roles.scope` itself only changes
 * via updateUserRoleScope(), not via the isActive-only PATCH path.
 */
export async function countEffectiveSuperAdmins(client: SupabaseClient): Promise<number> {
  const { data: scopedRows, error: scopeError } = await client.from('user_roles').select('user_id').eq('scope', 'SUPER_ADMIN');
  if (scopeError) throw scopeError;
  const userIds = (scopedRows ?? []).map((row) => row.user_id as string);
  if (userIds.length === 0) return 0;

  const { data: inactiveRows, error: adminError } = await client.from('admin_users').select('user_id').in('user_id', userIds).eq('is_active', false);
  if (adminError) throw adminError;
  const inactiveUserIds = new Set((inactiveRows ?? []).map((row) => row.user_id as string));

  return userIds.filter((id) => !inactiveUserIds.has(id)).length;
}

/**
 * user_roles has NO UPDATE policy for ANY role, including SUPER_ADMIN's own
 * client (by original Checkpoint 3B design — role assignment must never be
 * client-controlled, the same reason auth.service.ts's registerUser() uses
 * service-role for the initial INSERT). This is the single, narrow,
 * documented service-role use in this module — the actual authorization
 * decision to allow it already happened via requireScope('SUPER_ADMIN')
 * before this is ever called, and the scope value passed in is always
 * derived from a fixed admin_role->scope mapping (super-admin.mapper.ts),
 * never read directly from client input.
 */
export async function updateUserRoleScope(serviceClient: SupabaseClient, userId: string, scope: 'ADMIN' | 'SUPER_ADMIN' | 'MEMBER'): Promise<void> {
  const { error } = await serviceClient.from('user_roles').update({ scope, role: scope }).eq('user_id', userId);
  if (error) throw error;
}

export interface FeatureFlagRow {
  id: string;
  flag_key: string;
  description: string | null;
  is_enabled: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export async function listFeatureFlags(client: SupabaseClient): Promise<FeatureFlagRow[]> {
  const { data, error } = await client.from('feature_flags').select('*').order('flag_key', { ascending: true });
  if (error) throw error;
  return (data ?? []) as FeatureFlagRow[];
}

export async function findFeatureFlagByKey(client: SupabaseClient, flagKey: string): Promise<FeatureFlagRow | null> {
  const { data, error } = await client.from('feature_flags').select('*').eq('flag_key', flagKey).maybeSingle();
  if (error) throw error;
  return data as FeatureFlagRow | null;
}

export async function upsertFeatureFlag(
  client: SupabaseClient,
  fields: { flag_key: string; description: string | null; is_enabled: boolean; updated_by: string },
): Promise<FeatureFlagRow> {
  const { data, error } = await client.from('feature_flags').upsert(fields, { onConflict: 'flag_key' }).select('*').single();
  if (error) throw error;
  return data as FeatureFlagRow;
}

export interface BusinessSettingsRow {
  id: number;
  business_name: string | null;
  support_email: string | null;
  support_phone: string | null;
  office_address: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  seo_title: string | null;
  seo_description: string | null;
  social_links: Record<string, string> | null;
  updated_by: string | null;
  updated_at: string;
}

export async function getBusinessSettings(client: SupabaseClient): Promise<BusinessSettingsRow> {
  const { data, error } = await client.from('business_settings').select('*').eq('id', 1).single();
  if (error) throw error;
  return data as BusinessSettingsRow;
}

export async function updateBusinessSettings(client: SupabaseClient, fields: Record<string, unknown>): Promise<BusinessSettingsRow> {
  const { data, error } = await client.from('business_settings').update(fields).eq('id', 1).select('*').single();
  if (error) throw error;
  return data as BusinessSettingsRow;
}

/**
 * SUP.001 — every count here is read through the caller's own SUPER_ADMIN-
 * scoped client via the existing "Admins view all X" policies (users,
 * subscriptions, verification_documents, transactions, admin_users) — no
 * service-role needed for any of these, since RLS already grants
 * ADMIN/SUPER_ADMIN full read access to each table.
 *
 * monthlyRevenue is summed in application code (fetches only the `amount`
 * column for this month's SUCCESS transactions) — supabase-js's query
 * builder has no SUM() aggregate; acceptable at current data volumes, not
 * fabricated. `blockedUsers` counts the real DB states (SUSPENDED, BANNED)
 * — the docs/frontend's "blocked" terminology doesn't correspond to a
 * literal `BLOCKED` account_status value (same finding as Checkpoint 4H).
 */
export async function getPlatformStats(client: SupabaseClient) {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [totalUsers, totalAdmins, activeSubscriptions, totalVerified, blockedUsers, monthlyTxns] = await Promise.all([
    client.from('users').select('id', { count: 'exact', head: true }),
    client.from('admin_users').select('id', { count: 'exact', head: true }).eq('is_active', true),
    client.from('subscriptions').select('id', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
    client.from('verification_documents').select('id', { count: 'exact', head: true }).eq('status', 'APPROVED'),
    client.from('users').select('id', { count: 'exact', head: true }).in('account_status', ['SUSPENDED', 'BANNED']),
    client.from('transactions').select('amount').eq('status', 'SUCCESS').gte('created_at', startOfMonth.toISOString()),
  ]);

  for (const result of [totalUsers, totalAdmins, activeSubscriptions, totalVerified, blockedUsers, monthlyTxns]) {
    if (result.error) throw result.error;
  }

  const monthlyRevenue = (monthlyTxns.data ?? []).reduce((sum: number, row: { amount: number }) => sum + Number(row.amount), 0);

  return {
    totalUsers: totalUsers.count ?? 0,
    totalAdmins: totalAdmins.count ?? 0,
    activeSubscriptions: activeSubscriptions.count ?? 0,
    monthlyRevenue,
    totalVerified: totalVerified.count ?? 0,
    blockedUsers: blockedUsers.count ?? 0,
  };
}
