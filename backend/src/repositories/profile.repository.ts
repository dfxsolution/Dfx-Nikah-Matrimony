import { SupabaseClient } from '@supabase/supabase-js';

/**
 * All functions here take the CALLER's own Supabase client (see
 * config/supabase.ts getUserClient) — every read/write goes through RLS as
 * that authenticated user. Nothing in this module uses the service-role
 * client; ownership and visibility are enforced by the database itself
 * ("Users update own profile", "Members view approved profiles", "Users
 * manage own photos" — migration 20260812000200), not by application code
 * re-checking a user_id.
 */

export interface UserProfileRow {
  id: string;
  user_id: string;
  gender: string | null;
  date_of_birth: string | null;
  marital_status: string | null;
  has_children: boolean | null;
  number_of_children: number | null;
  sect: string | null;
  prayer_frequency: string | null;
  religious_practice: string | null;
  revert: boolean | null;
  height_cm: number | null;
  weight_kg: number | null;
  complexion: string | null;
  languages: string[] | null;
  education_level: string | null;
  profession: string | null;
  income_band: string | null;
  family_type: string | null;
  father_occupation: string | null;
  mother_occupation: string | null;
  siblings_count: number | null;
  diet: string | null;
  smoking: boolean | null;
  relocation_willing: boolean | null;
  about_me: string | null;
  partner_preferences: string | null;
  profile_visibility: string | null;
  photo_visibility: string | null;
  show_online_status: boolean | null;
  profile_completion_score: number;
  is_profile_approved: boolean;
  // Profile-publication moderation state (Stage 5B) — separate from identity
  // verification (verification_documents.status). See
  // docs/STAGE-5B-PROFILE-APPROVAL.md for the distinction.
  approval_status: string | null;
  approval_reason_code: string | null;
  approval_rejected_by: string | null;
  approval_rejected_at: string | null;
  approval_admin_notes: string | null;
}

export interface ProfilePhotoRow {
  id: string;
  user_id: string;
  photo_url: string;
  storage_key: string | null;
  is_primary: boolean;
  display_order: number;
}

export async function findProfileByUserId(client: SupabaseClient, userId: string): Promise<UserProfileRow | null> {
  const { data, error } = await client.from('user_profiles').select('*').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data as UserProfileRow | null;
}

export async function insertProfile(
  client: SupabaseClient,
  userId: string,
  fields: Record<string, unknown>,
): Promise<UserProfileRow> {
  const { data, error } = await client
    .from('user_profiles')
    .insert({ user_id: userId, ...fields })
    .select('*')
    .single();
  if (error) throw error;
  return data as UserProfileRow;
}

export async function updateProfile(
  client: SupabaseClient,
  userId: string,
  fields: Record<string, unknown>,
): Promise<UserProfileRow> {
  const { data, error } = await client
    .from('user_profiles')
    .update(fields)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data as UserProfileRow;
}

export async function listPhotos(client: SupabaseClient, userId: string): Promise<ProfilePhotoRow[]> {
  const { data, error } = await client
    .from('profile_photos')
    .select('*')
    .eq('user_id', userId)
    .order('is_primary', { ascending: false })
    .order('display_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as ProfilePhotoRow[];
}

export async function insertPhoto(
  client: SupabaseClient,
  userId: string,
  photoUrl: string,
  storageKey: string,
  isPrimary: boolean,
  displayOrder: number,
): Promise<ProfilePhotoRow> {
  const { data, error } = await client
    .from('profile_photos')
    .insert({ user_id: userId, photo_url: photoUrl, storage_key: storageKey, is_primary: isPrimary, display_order: displayOrder })
    .select('*')
    .single();
  if (error) throw error;
  return data as ProfilePhotoRow;
}

export async function findPhotoById(client: SupabaseClient, photoId: string): Promise<ProfilePhotoRow | null> {
  const { data, error } = await client.from('profile_photos').select('*').eq('id', photoId).maybeSingle();
  if (error) throw error;
  return data as ProfilePhotoRow | null;
}

export async function deletePhotoById(client: SupabaseClient, photoId: string): Promise<void> {
  const { error } = await client.from('profile_photos').delete().eq('id', photoId);
  if (error) throw error;
}

export async function clearPrimaryFlag(client: SupabaseClient, userId: string): Promise<void> {
  const { error } = await client.from('profile_photos').update({ is_primary: false }).eq('user_id', userId);
  if (error) throw error;
}

export async function setPrimaryFlag(client: SupabaseClient, photoId: string): Promise<void> {
  const { error } = await client.from('profile_photos').update({ is_primary: true }).eq('id', photoId);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Profile approval (Stage 5B) — reused, pre-existing schema
// (migration 20260812000200: approval_status/approval_reason_code/
// approval_rejected_by/approval_rejected_at/approval_admin_notes,
// plus the "Admins approve profiles" RLS UPDATE policy). No migration
// required — see docs/STAGE-5B-PROFILE-APPROVAL.md.
// ---------------------------------------------------------------------------

export interface ProfileApprovalQueueRow {
  user_id: string;
  gender: string | null;
  profile_completion_score: number;
  approval_status: string | null;
  created_at: string;
}

export async function listPendingApprovals(
  client: SupabaseClient,
  filters: { page: number; pageSize: number },
): Promise<{ rows: ProfileApprovalQueueRow[]; total: number }> {
  const offset = (filters.page - 1) * filters.pageSize;
  const { data, error, count } = await client
    .from('user_profiles')
    .select('user_id, gender, profile_completion_score, approval_status, created_at', { count: 'exact' })
    .eq('approval_status', 'PENDING')
    .eq('is_deleted', false)
    .order('created_at', { ascending: true })
    .range(offset, offset + filters.pageSize - 1);
  if (error) throw error;
  return { rows: (data ?? []) as ProfileApprovalQueueRow[], total: count ?? 0 };
}

/** Minimal read used only to check the current approval_status before writing (never select('*') for this — same convention as findMemberAccountStatus). */
export async function findApprovalStatus(client: SupabaseClient, userId: string): Promise<{ user_id: string; approval_status: string | null } | null> {
  const { data, error } = await client.from('user_profiles').select('user_id, approval_status').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data as { user_id: string; approval_status: string | null } | null;
}

/**
 * Optimistic-concurrency guarded review write, identical pattern to
 * verification.repository.ts::reviewVerification — the WHERE clause
 * requires approval_status to still equal what was just read; if a second
 * admin already reviewed this profile between the read and this write,
 * zero rows match and `null` is returned.
 */
export async function reviewProfileApproval(
  client: SupabaseClient,
  userId: string,
  expectedStatus: string,
  fields: Record<string, unknown>,
): Promise<UserProfileRow | null> {
  const { data, error } = await client
    .from('user_profiles')
    .update(fields)
    .eq('user_id', userId)
    .eq('approval_status', expectedStatus)
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data as UserProfileRow | null;
}
