import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { getAuthToken } from '@/lib/api/getAuthToken';
import { matchesApi, BackendFeedQuery } from '../api/matchesApi';
import { dashboardService } from '../api/dashboardService';
import { useFilterStore, Filters } from '../store/useFilterStore';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

/**
 * Maps the frontend's filter UI state onto exactly the query params the
 * backend accepts (matching.validation.ts::feedQuerySchema). Two frontend
 * filter values are deliberately dropped here, not forwarded:
 *  - `onlineNow`/`onlineOnly`: backend documents this as a no-op placeholder
 *    (no presence tracking exists) — the toggle itself has been removed
 *    from the UI (see FilterSidebar.tsx), so there is nothing to map.
 *  - `hasPhoto`: no backend query param exists for this; left as a
 *    genuinely UI-only concern (not sent, not silently invented backend-side).
 */
function toBackendQuery(filters: Filters, cursor: string | undefined, limit: number): BackendFeedQuery {
  const [minAge, maxAge] = filters.ageRange ?? [];
  return {
    cursor,
    limit,
    verifiedOnly: filters.verifiedOnly,
    premiumOnly: filters.premiumOnly, // backend documents this as a no-op today (Subscriptions gate not built) — passed through honestly, not hidden
    minAge,
    maxAge,
    sect: filters.sect,
    practice: filters.practice || filters.religiousPractice,
    location: filters.location,
    sortBy: filters.sortBy === 'best' || filters.sortBy === 'active' || filters.sortBy === 'newest' ? filters.sortBy : undefined,
  };
}

export function useMatchFeed() {
  const filters = useFilterStore((state) => state.filters);
  const { isAuthenticated } = useAuth();

  return useInfiniteQuery({
    queryKey: ['matchFeed', filters],
    queryFn: ({ pageParam }) => matchesApi.getFeed(requireToken(), toBackendQuery(filters, pageParam as string | undefined, 12)),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: undefined as string | undefined,
    enabled: isAuthenticated,
  });
}

export function useAIRecommendations() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['aiRecommendations'],
    queryFn: () => matchesApi.getRecommendations(requireToken(), 5),
    enabled: isAuthenticated,
  });
}

export function useMatchDetail(id: string | null | undefined) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['matchDetail', id],
    queryFn: () => matchesApi.getMatchDetail(requireToken(), id as string),
    enabled: isAuthenticated && !!id,
  });
}

// dashboardService remains a local mock — no backend endpoint exists for a
// combined "dashboard summary" (profileHealthScore/recentVisitorsCount/
// pendingRequestsCount/alerts). Out of scope for Stage 6 (Matching +
// Interests): none of its fields come from /matches/* or /interests/*.
export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: () => dashboardService.getSummary(),
  });
}
