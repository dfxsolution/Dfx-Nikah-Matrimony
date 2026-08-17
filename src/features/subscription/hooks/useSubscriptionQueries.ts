import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { getAuthToken } from '@/lib/api/getAuthToken';
import { subscriptionApi } from '../api/subscriptionApi';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

/** SUB.001 — public; no auth gate, matches backend (no Bearer required). */
export function useSubscriptionPlans() {
  return useQuery({
    queryKey: ['subscriptionPlans'],
    queryFn: () => subscriptionApi.getPlans(),
  });
}

/** SUB.002 — real entitlement/state source of truth for the Premium UI. */
export function useSubscriptionMe() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['subscriptionMe'],
    queryFn: () => subscriptionApi.getMySubscription(requireToken()),
    enabled: isAuthenticated,
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason?: string) => subscriptionApi.cancel(requireToken(), reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptionMe'] });
    },
  });
}
