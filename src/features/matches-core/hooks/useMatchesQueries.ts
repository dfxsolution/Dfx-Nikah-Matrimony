import { useInfiniteQuery, useQuery, useMutation } from '@tanstack/react-query';
import { matchesService } from '../api/matchesService';
import { dashboardService } from '../api/dashboardService';
import { useFilterStore } from '../store/useFilterStore';

export function useMatchFeed() {
  const filters = useFilterStore((state) => state.filters);

  return useInfiniteQuery({
    queryKey: ['matchFeed', filters],
    queryFn: ({ pageParam = undefined }) => 
      matchesService.getFeed({ cursor: pageParam as string | undefined, limit: 12, filters }),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: undefined as string | undefined,
  });
}

export function useAIRecommendations() {
  return useQuery({
    queryKey: ['aiRecommendations'],
    queryFn: () => matchesService.getRecommendations(),
  });
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: () => dashboardService.getSummary(),
  });
}

export function useSendInterest() {
  return useMutation({
    mutationFn: (matchId: string) => matchesService.sendInterest(matchId),
    // In a real app, you would invalidate queries or optimistically update the feed here
  });
}
