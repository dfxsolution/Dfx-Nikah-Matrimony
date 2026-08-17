import { SupabaseClient } from '@supabase/supabase-js';
import { AuthScope } from '../modules/auth/auth.types';

/**
 * Reads user_roles through the CALLER's own Supabase client so RLS applies
 * normally ("Users view own roles" — see migration 001). This repository
 * never uses the service-role client for reads; only role.service writes
 * (initial role assignment on signup) need elevated privilege, and that
 * happens directly in auth.service where the reason is documented inline.
 */
export async function getScopesForUser(client: SupabaseClient, userId: string): Promise<AuthScope[]> {
  const { data, error } = await client
    .from('user_roles')
    .select('scope')
    .eq('user_id', userId);

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => row.scope as AuthScope);
}

/**
 * Used by requireAuth (Checkpoint 4J) to cover the gap instruction #6
 * explicitly asks for: "an inactive admin must not perform protected
 * operations." Returns null if the user has no admin_users row at all
 * (a plain member — irrelevant to this check), or the row's is_active flag
 * if one exists. Read through the caller's own client — "Admins view admin
 * users" RLS lets any ADMIN/SUPER_ADMIN read admin_users, and a user always
 * has RLS access to their own row via the same policy's scope check
 * evaluated against themselves.
 */
export async function getAdminActiveStatus(client: SupabaseClient, userId: string): Promise<boolean | null> {
  const { data, error } = await client.from('admin_users').select('is_active').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return (data as { is_active: boolean } | null)?.is_active ?? null;
}
