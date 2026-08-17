import { SupabaseClient } from '@supabase/supabase-js';

/** All queries use the CALLER's own client — RLS (migration 20260812001800)
 * is what actually decides which profiles come back, not this code. */

export interface OwnProfileSummary {
  gender: string | null;
  sect: string | null;
  religious_practice: string | null;
  date_of_birth: string | null;
}

export async function getOwnProfileSummary(client: SupabaseClient, userId: string): Promise<OwnProfileSummary | null> {
  const { data, error } = await client
    .from('user_profiles')
    .select('gender, sect, religious_practice, date_of_birth')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as OwnProfileSummary | null;
}

/** Users with an ACCEPTED interest relationship with the caller — excluded
 * from discovery feeds (already matched, feed is for finding NEW people). */
export async function listAcceptedPartnerIds(client: SupabaseClient, userId: string): Promise<string[]> {
  const { data, error } = await client
    .from('interests')
    .select('from_user_id, to_user_id')
    .eq('status', 'ACCEPTED')
    .or(`from_user_id.eq.${userId},to_user_id.eq.${userId}`);
  if (error) throw error;
  return (data ?? []).map((row) => (row.from_user_id === userId ? row.to_user_id : row.from_user_id));
}

export interface CandidateProfileRow {
  user_id: string;
  first_name?: string | null; // joined from users, see queryCandidates
  last_name?: string | null;
  date_of_birth: string | null;
  height_cm: number | null;
  city: string | null;
  country: string | null;
  profession: string | null;
  education_level: string | null;
  sect: string | null;
  religious_practice: string | null;
  about_me: string | null;
  created_at: string;
  profile_completion_score: number;
}

export interface CandidateQuery {
  excludeUserIds: string[];
  gender?: string;
  minDob?: string;
  maxDob?: string;
  sect?: string;
  practice?: string;
  locationQuery?: string;
  sortBy: 'best' | 'active' | 'newest';
  limit: number;
  offset: number;
}

/**
 * Filtering happens entirely in SQL (WHERE clauses) plus a single indexed
 * range-based pagination — never loads the whole table into Node. 'best'
 * sort overfetches a small, bounded multiple of `limit` so the in-process
 * compatibility heuristic (see matching.service.ts) has a slightly wider
 * pool to rank within; this is NOT a full-table scan, just a bounded
 * candidate window sized off the caller's own requested page size.
 */
export async function queryCandidates(
  client: SupabaseClient,
  query: CandidateQuery,
): Promise<{ rows: CandidateProfileRow[]; total: number }> {
  const overfetch = query.sortBy === 'best' ? Math.min(query.limit * 3, 100) : query.limit;

  let builder = client
    .from('user_profiles')
    .select(
      'user_id, date_of_birth, height_cm, city, country, profession, education_level, sect, religious_practice, about_me, created_at, profile_completion_score',
      { count: 'exact' },
    )
    .eq('is_profile_approved', true);

  if (query.excludeUserIds.length > 0) {
    builder = builder.not('user_id', 'in', `(${query.excludeUserIds.join(',')})`);
  }
  if (query.gender) builder = builder.eq('gender', query.gender);
  if (query.minDob) builder = builder.gte('date_of_birth', query.minDob);
  if (query.maxDob) builder = builder.lte('date_of_birth', query.maxDob);
  if (query.sect) builder = builder.ilike('sect', query.sect);
  if (query.practice) builder = builder.ilike('religious_practice', query.practice);
  if (query.locationQuery) {
    builder = builder.or(`city.ilike.%${query.locationQuery}%,country.ilike.%${query.locationQuery}%`);
  }

  if (query.sortBy === 'newest') {
    builder = builder.order('created_at', { ascending: false });
  } else if (query.sortBy === 'active') {
    // No presence/online tracking exists yet — profile_completion_score is
    // used as a best-effort proxy for "more engaged" profiles, documented
    // placeholder, not a claim of real activity data.
    builder = builder.order('profile_completion_score', { ascending: false });
  } else {
    builder = builder.order('created_at', { ascending: false });
  }

  builder = builder.range(query.offset, query.offset + overfetch - 1);

  const { data, error, count } = await builder;
  if (error) throw error;

  return { rows: (data ?? []) as CandidateProfileRow[], total: count ?? 0 };
}

export async function findProfileById(client: SupabaseClient, userId: string): Promise<CandidateProfileRow | null> {
  const { data, error } = await client
    .from('user_profiles')
    .select(
      'user_id, date_of_birth, height_cm, city, country, profession, education_level, sect, religious_practice, about_me, created_at, profile_completion_score',
    )
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as CandidateProfileRow | null;
}

/** Single batched lookup (never per-row) for a bounded page of user ids. */
export async function fetchUsersByIds(
  client: SupabaseClient,
  userIds: string[],
): Promise<Map<string, { first_name: string | null; last_name: string | null; email_verified_at: string | null }>> {
  if (userIds.length === 0) return new Map();
  const { data, error } = await client.from('users').select('id, first_name, last_name, email_verified_at').in('id', userIds);
  if (error) throw error;
  const map = new Map<string, { first_name: string | null; last_name: string | null; email_verified_at: string | null }>();
  for (const row of data ?? []) {
    map.set(row.id, { first_name: row.first_name, last_name: row.last_name, email_verified_at: row.email_verified_at });
  }
  return map;
}

export async function fetchPrimaryPhotos(client: SupabaseClient, userIds: string[]): Promise<Map<string, string[]>> {
  if (userIds.length === 0) return new Map();
  const { data, error } = await client
    .from('profile_photos')
    .select('user_id, photo_url, is_primary, display_order')
    .in('user_id', userIds)
    .order('is_primary', { ascending: false })
    .order('display_order', { ascending: true });
  if (error) throw error;
  const map = new Map<string, string[]>();
  for (const row of data ?? []) {
    const list = map.get(row.user_id) ?? [];
    list.push(row.photo_url);
    map.set(row.user_id, list);
  }
  return map;
}
