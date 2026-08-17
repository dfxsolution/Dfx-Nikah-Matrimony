import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getAuthToken } from '@/lib/api/getAuthToken';
import { paymentsApi, CreateIntentInput, ConfirmPaymentInput } from '../api/paymentsApi';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

/** PAY.001 — creates a Razorpay order. A 503 (gateway not configured) is a real, expected outcome in this environment, not an error to hide. */
export function useCreatePaymentIntent() {
  return useMutation({
    mutationFn: (input: CreateIntentInput) => paymentsApi.createIntent(requireToken(), input),
  });
}

/**
 * PAY.002 — confirms a completed Razorpay checkout. Only on this call's
 * success does the backend consider the subscription activated; refreshes
 * the real entitlement (`subscriptionMe`) afterward so the UI reflects
 * backend state, never a locally-assumed success.
 */
export function useConfirmPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ConfirmPaymentInput) => paymentsApi.confirmPayment(requireToken(), input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptionMe'] });
    },
  });
}
