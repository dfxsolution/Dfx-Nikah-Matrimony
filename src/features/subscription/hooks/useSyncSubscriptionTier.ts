import { useEffect } from 'react';
import { useSubscriptionStore } from '../store/useSubscriptionStore';
import { useSubscriptionMe } from './useSubscriptionQueries';

/**
 * Keeps `useSubscriptionStore`'s tier in sync with the real backend
 * entitlement (`GET /subscriptions/me`) instead of a locally-toggled demo
 * value (Stage 12 — removes the old "Demo Subscription Tier Switcher").
 *
 * The store's tier is used only for FRONTEND-ONLY capability gating/UI
 * (documented since Checkpoint 4G as not a security boundary — the backend
 * never trusts it). Backend entitlement is binary (entitled/not, per
 * `subscription.mapper.ts::isEntitled()`), so both GOLD and PLATINUM map to
 * the store's single 'GOLD' tier — there is no backend-side PLATINUM-only
 * capability split to preserve.
 */
export function useSyncSubscriptionTier() {
  const { data: subscription } = useSubscriptionMe();
  const setTier = useSubscriptionStore((s) => s.setTier);

  useEffect(() => {
    if (!subscription) {
      setTier('FREE');
      return;
    }
    const notExpired = !subscription.expiryDate || new Date(subscription.expiryDate) >= new Date();
    const entitled =
      (subscription.status === 'ACTIVE' && notExpired) ||
      (subscription.status === 'CANCELLED' && !!subscription.expiryDate && notExpired);
    setTier(entitled ? 'GOLD' : 'FREE');
  }, [subscription, setTier]);
}
