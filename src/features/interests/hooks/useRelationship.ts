import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { getAuthToken } from '@/lib/api/getAuthToken';
import { interestsApi, RelationshipResponse } from '../api/interestsApi';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

export function relationshipQueryKey(targetUserId: string | null | undefined) {
  return ['relationship', targetUserId];
}

/**
 * Server-state source of truth for a MEMBER/target relationship — replaces
 * the old mock relationshipService entirely. `interestId` (when present) is
 * the real UUID every accept/reject/withdraw/shortlist mutation requires;
 * there is no other way to obtain it, since backend send/list responses
 * don't otherwise expose it to a card that hasn't sent yet.
 */
export function useRelationshipStatus(targetUserId: string | null | undefined) {
  const { isAuthenticated } = useAuth();

  return useQuery<RelationshipResponse>({
    queryKey: relationshipQueryKey(targetUserId),
    queryFn: () => interestsApi.getRelationship(requireToken(), targetUserId as string),
    enabled: isAuthenticated && !!targetUserId,
    staleTime: 1000 * 30,
  });
}

/**
 * Every mutation below invalidates the relationship query (not just the
 * single interest) because the backend's send/accept/reject/withdraw
 * responses don't carry enough shape to hand-patch the cache safely (e.g. a
 * mutual match on send flips status to ACCEPTED with no flag saying so —
 * see interestsApi.ts). Re-fetching is the only way to stay correct.
 */
function useInvalidateRelationship() {
  const queryClient = useQueryClient();
  return (targetUserId: string) => {
    queryClient.invalidateQueries({ queryKey: relationshipQueryKey(targetUserId) });
  };
}

export function useSendInterest(targetUserId: string | null | undefined) {
  const invalidate = useInvalidateRelationship();
  return useMutation({
    mutationFn: () => interestsApi.sendInterest(requireToken(), targetUserId as string),
    onSuccess: () => {
      if (targetUserId) invalidate(targetUserId);
    },
  });
}

export function useAcceptInterest(targetUserId: string | null | undefined) {
  const invalidate = useInvalidateRelationship();
  return useMutation({
    mutationFn: (interestId: string) => interestsApi.acceptInterest(requireToken(), interestId),
    onSuccess: () => {
      if (targetUserId) invalidate(targetUserId);
    },
  });
}

export function useRejectInterest(targetUserId: string | null | undefined) {
  const invalidate = useInvalidateRelationship();
  return useMutation({
    mutationFn: (interestId: string) => interestsApi.rejectInterest(requireToken(), interestId),
    onSuccess: () => {
      if (targetUserId) invalidate(targetUserId);
    },
  });
}

export function useWithdrawInterest(targetUserId: string | null | undefined) {
  const invalidate = useInvalidateRelationship();
  return useMutation({
    mutationFn: (interestId: string) => interestsApi.withdrawInterest(requireToken(), interestId),
    onSuccess: () => {
      if (targetUserId) invalidate(targetUserId);
    },
  });
}

export function useToggleShortlist(targetUserId: string | null | undefined) {
  const invalidate = useInvalidateRelationship();
  return useMutation({
    mutationFn: ({ interestId, action }: { interestId: string; action: 'add' | 'remove' }) =>
      interestsApi.toggleShortlist(requireToken(), interestId, action),
    onSuccess: () => {
      if (targetUserId) invalidate(targetUserId);
    },
  });
}
