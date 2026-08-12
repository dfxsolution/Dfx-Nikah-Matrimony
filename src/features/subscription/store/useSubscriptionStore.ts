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
  toggleTier: () => void;
  hasCapability: (capability: SubscriptionCapability) => boolean;
  requireCapability: (capability: SubscriptionCapability, onGranted: () => void) => boolean;
  openUpgradeModal: (capability?: SubscriptionCapability) => void;
  closeUpgradeModal: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  tier: 'FREE', // Defaults to FREE to demonstrate subscription enforcement
  activeRestrictedCapability: null,

  setTier: (tier: SubscriptionTier) => set({ tier }),

  toggleTier: () => set((state) => ({ 
    tier: state.tier === 'FREE' ? 'GOLD' : 'FREE' 
  })),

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
