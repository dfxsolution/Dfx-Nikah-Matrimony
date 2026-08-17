import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Owner/self reads+writes use the CALLER's own client (RLS: "Users view own
 * verification", "Users submit verification", "Users resubmit own
 * verification" — migrations 20260812000600 + 20260812002300).
 *
 * Cross-user status checks (Profile/Matching's isVerified) use the
 * CALLER's own client too, but rely on the narrow
 * "Members view verification status of visible profiles" policy
 * (migration 20260812002200) — and this repository is the ONLY place that
 * projects columns for that path, always `status` alone, never
 * document_number/urls/admin_note.
 *
 * Admin review writes use the caller's OWN admin-scoped client (RLS:
 * "Admins review verification"), not service-role — see verification.service.ts
 * for why service-role is used only for the audit log insert, not for the
 * review write itself.
 */

export interface VerificationDocumentRow {
  id: string;
  user_id: string;
  document_type_code: string;
  document_number: string;
  front_image_url: string;
  back_image_url: string | null;
  selfie_url: string;
  status: string;
  verification_level: number;
  liveness_verified: boolean;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  rejection_reason_code: string | null;
  admin_note: string | null;
}

export async function findOwnVerification(client: SupabaseClient, userId: string): Promise<VerificationDocumentRow | null> {
  const { data, error } = await client.from('verification_documents').select('*').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data as VerificationDocumentRow | null;
}

/** Cross-user: status ONLY. Never call with select('*') for another user's row. */
export async function findStatusForUsers(client: SupabaseClient, userIds: string[]): Promise<Map<string, string>> {
  if (userIds.length === 0) return new Map();
  const { data, error } = await client.from('verification_documents').select('user_id, status').in('user_id', userIds);
  if (error) throw error;
  const map = new Map<string, string>();
  for (const row of data ?? []) map.set(row.user_id, row.status);
  return map;
}

export async function insertVerification(
  client: SupabaseClient,
  userId: string,
  fields: Record<string, unknown>,
): Promise<VerificationDocumentRow> {
  const { data, error } = await client
    .from('verification_documents')
    .insert({ user_id: userId, status: 'PENDING', verification_level: 0, liveness_verified: false, ...fields })
    .select('*')
    .single();
  if (error) throw error;
  return data as VerificationDocumentRow;
}

export async function updateOwnVerification(
  client: SupabaseClient,
  userId: string,
  fields: Record<string, unknown>,
): Promise<VerificationDocumentRow> {
  const { data, error } = await client
    .from('verification_documents')
    .update(fields)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data as VerificationDocumentRow;
}

export async function findById(client: SupabaseClient, id: string): Promise<VerificationDocumentRow | null> {
  const { data, error } = await client.from('verification_documents').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as VerificationDocumentRow | null;
}

/**
 * Admin review write. Includes `.eq('status', expectedStatus)` as an
 * optimistic-concurrency guard: if a second admin already changed the
 * status, this UPDATE matches zero rows instead of silently overwriting
 * their decision (see the concurrency test — "two admins reviewing the
 * same case simultaneously" cannot produce APPROVED+REJECTED).
 */
export async function reviewVerification(
  client: SupabaseClient,
  id: string,
  expectedStatus: string,
  fields: Record<string, unknown>,
): Promise<VerificationDocumentRow | null> {
  const { data, error } = await client
    .from('verification_documents')
    .update(fields)
    .eq('id', id)
    .eq('status', expectedStatus)
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data as VerificationDocumentRow | null;
}

export interface AdminQueueQuery {
  documentType?: string;
  page: number;
  pageSize: number;
}

export async function listPendingQueue(
  client: SupabaseClient,
  query: AdminQueueQuery,
): Promise<{ rows: VerificationDocumentRow[]; total: number }> {
  let builder = client
    .from('verification_documents')
    .select('*', { count: 'exact' })
    .in('status', ['PENDING', 'UNDER_REVIEW'])
    .order('submitted_at', { ascending: true }); // oldest-first — FIFO review queue

  if (query.documentType) {
    builder = builder.eq('document_type_code', query.documentType);
  }

  const offset = (query.page - 1) * query.pageSize;
  builder = builder.range(offset, offset + query.pageSize - 1);

  const { data, error, count } = await builder;
  if (error) throw error;
  return { rows: (data ?? []) as VerificationDocumentRow[], total: count ?? 0 };
}
