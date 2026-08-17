/**
 * Real backend-backed Matching API client (Stage 6).
 *
 * Calls the frozen Express `/matches/*` contract exactly as documented in
 * docs/BACKEND-CONTRACT-FREEZE.md and backend/src/modules/matching/*. No
 * endpoint invented, no field fabricated. `compatibilityScore` is the
 * backend's own documented placeholder heuristic — not recomputed here.
 */

import { apiRequest } from '@/lib/api/httpClient';

/** Mirrors backend MatchProfileResponse (backend/src/modules/matching/matching.types.ts) exactly. */
export interface BackendMatchProfile {
  id: string;
  name: string;
  age: number | null;
  height: number | null;
  location: { city: string | null; country: string | null };
  profession: string | null;
  education: string | null;
  sect: string | null;
  religiousPractice: string | null;
  isPremium: boolean;
  isVerified: boolean;
  /** Always false today — no presence tracking exists yet. Do not treat as live. */
  isOnline: boolean;
  /** Always null today — no presence tracking exists yet. Do not treat as live. */
  lastActive: string | null;
  compatibilityScore: number;
  photos: string[];
  /** Always [] today — no mutual-interests computation exists yet. */
  mutualInterests: string[];
  about: string | null;
}

export interface BackendMatchFeedResponse {
  data: BackendMatchProfile[];
  nextCursor: string | null;
  total: number;
}

/** Only the query params the backend actually accepts (matching.validation.ts::feedQuerySchema). */
export interface BackendFeedQuery {
  cursor?: string;
  limit?: number;
  verifiedOnly?: boolean;
  premiumOnly?: boolean; // documented backend no-op — Subscriptions not built
  onlineOnly?: boolean; // documented backend no-op — no presence tracking
  minAge?: number;
  maxAge?: number;
  sect?: string;
  practice?: string;
  location?: string;
  sortBy?: 'best' | 'active' | 'newest';
}

function toQueryString(query: BackendFeedQuery | { limit?: number }): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const matchesApi = {
  getFeed: (token: string, query: BackendFeedQuery) =>
    apiRequest<BackendMatchFeedResponse>(`/matches/feed${toQueryString(query)}`, { method: 'GET', token }),

  getRecommendations: (token: string, limit?: number) =>
    apiRequest<BackendMatchProfile[]>(`/matches/recommendations${toQueryString({ limit })}`, {
      method: 'GET',
      token,
    }),

  getMatchDetail: (token: string, id: string) =>
    apiRequest<BackendMatchProfile>(`/matches/${id}`, { method: 'GET', token }),
};
