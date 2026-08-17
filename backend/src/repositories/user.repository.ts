import { SupabaseClient } from '@supabase/supabase-js';

export interface UserRecord {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  email_verified_at: string | null;
}

/** Reads through the caller's own client — RLS: "Users view own auth record". */
export async function getUserById(client: SupabaseClient, userId: string): Promise<UserRecord | null> {
  const { data, error } = await client
    .from('users')
    .select('id, email, first_name, last_name, email_verified_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as UserRecord | null;
}

/**
 * Used by requireAuth (Checkpoint 4H) to cut off access for a suspended/
 * banned/deleted account on its very next request. This is deliberately
 * separate from getUserById to keep the per-request auth check minimal —
 * one column, not the full row.
 */
export async function getAccountStatus(client: SupabaseClient, userId: string): Promise<string | null> {
  const { data, error } = await client.from('users').select('account_status').eq('id', userId).maybeSingle();
  if (error) throw error;
  return (data as { account_status: string } | null)?.account_status ?? null;
}
