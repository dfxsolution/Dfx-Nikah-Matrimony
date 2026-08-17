'use client';

import { create } from 'zustand';
import { 
  SubscriptionTier, 
  SubscriptionCapability, 
  SubscriptionGuardManager 
} from '@/lib/permissions/subscriptionGuard';

interface SubscriptionState {
  tier: SubscriptionTier;
  activeRestrictedCapability: SubscriptionCapability | null;
  setTier: (tier: SubscriptionTier) => void;
  hasCapability: (capability: SubscriptionCapability) => boolean;
  requireCapability: (capability: SubscriptionCapability, onGranted: () => void) => boolean;
  openUpgradeModal: (capability?: SubscriptionCapability) => void;
  closeUpgradeModal: () => void;
}

/**
 * `tier` starts FREE and is kept in sync with the real backend entitlement
 * by `useSyncSubscriptionTier()` (Stage 12) — never set by a demo/manual
 * toggle. FRONTEND-ONLY gating (documented since Checkpoint 4G): the backend
 * never trusts this value.
 */
export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  tier: 'FREE',
  activeRestrictedCapability: null,

  setTier: (tier: SubscriptionTier) => set({ tier }),

  hasCapability: (capability: SubscriptionCapability) => {
    return SubscriptionGuardManager.hasCapability(get().tier, capability);
  },

  requireCapability: (capability: SubscriptionCapability, onGranted: () => void) => {
    if (get().hasCapability(capability)) {
      onGranted();
      return true;
    } else {
      set({ activeRestrictedCapability: capability });
      return false;
    }
  },

  openUpgradeModal: (capability?: SubscriptionCapability) => {
    set({ activeRestrictedCapability: capability || 'VIEW_FULL_PROFILE' });
  },

  closeUpgradeModal: () => {
    set({ activeRestrictedCapability: null });
  }
}));
