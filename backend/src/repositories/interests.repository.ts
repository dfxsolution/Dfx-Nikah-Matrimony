import { SupabaseClient } from '@supabase/supabase-js';
import { InterestStatus } from '../modules/interests/interests.types';

/** All functions use the CALLER's own client — RLS (migration
 * 20260812000300 + 20260812001700) enforces who can see/touch which row. */

export interface InterestRow {
  id: string;
  from_user_id: string;
  to_user_id: string;
  status: InterestStatus;
  created_at: string;
  responded_at: string | null;
  is_shortlisted: boolean;
}

export async function findBetween(client: SupabaseClient, userA: string, userB: string): Promise<InterestRow | null> {
  const { data, error } = await client
    .from('interests')
    .select('*')
    .or(`and(from_user_id.eq.${userA},to_user_id.eq.${userB}),and(from_user_id.eq.${userB},to_user_id.eq.${userA})`)
    .maybeSingle();
  if (error) throw error;
  return data as InterestRow | null;
}

export async function findById(client: SupabaseClient, id: string): Promise<InterestRow | null> {
  const { data, error } = await client.from('interests').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as InterestRow | null;
}

export async function insert(client: SupabaseClient, fromUserId: string, toUserId: string): Promise<InterestRow> {
  const { data, error } = await client
    .from('interests')
    .insert({ from_user_id: fromUserId, to_user_id: toUserId, status: 'PENDING' })
    .select('*')
    .single();
  if (error) throw error;
  return data as InterestRow;
}

export async function updateStatus(
  client: SupabaseClient,
  id: string,
  status: InterestStatus,
  extra: Record<string, unknown> = {},
): Promise<InterestRow> {
  const { data, error } = await client
    .from('interests')
    .update({ status, ...extra })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as InterestRow;
}

export async function setShortlisted(client: SupabaseClient, id: string, isShortlisted: boolean): Promise<InterestRow> {
  const { data, error } = await client
    .from('interests')
    .update({ is_shortlisted: isShortlisted })
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw error;
  return data as InterestRow;
}
