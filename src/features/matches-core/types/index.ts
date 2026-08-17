/**
 * Mirrors backend MatchProfileResponse exactly (see
 * src/features/matches-core/api/matchesApi.ts::BackendMatchProfile) — fields
 * are nullable because the backend returns null, not a fabricated default,
 * when a candidate hasn't filled in that section. `isOnline`/`lastActive`
 * are always false/null today (no presence tracking); `mutualInterests` is
 * always [] (no computation exists) — do not render these as if they carry
 * real signal (see MatchCard.tsx / MatchPreviewDrawer.tsx).
 */
export interface MatchProfile {
  id: string;
  name: string;
  age: number | null;
  height: number | null; // cm
  location: {
    city: string | null;
    country: string | null;
  };
  profession: string | null;
  education: string | null;
  sect: string | null;
  religiousPractice: string | null;
  isPremium: boolean;
  isVerified: boolean;
  isOnline: boolean;
  lastActive: string | null; // ISO date string
  compatibilityScore: number; // 0-100, backend heuristic placeholder
  photos: string[]; // URLs
  mutualInterests: string[];
  about: string | null;
}

export interface DashboardSummary {
  profileHealthScore: number;
  recentVisitorsCount: number;
  pendingRequestsCount: number;
  todaysMatchesCount: number;
  hasPremium: boolean;
  alerts: Array<{
    id: string;
    type: 'warning' | 'info' | 'success';
    message: string;
    actionLink?: string;
  }>;
}
