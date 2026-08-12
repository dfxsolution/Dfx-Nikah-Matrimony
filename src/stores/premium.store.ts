import { create } from 'zustand';
import { SubscriptionTier, CapabilityName, PermissionEngine } from '@/lib/permissions/permissionEngine';

interface PremiumState {
  tier: SubscriptionTier;
  isUpgradeModalOpen: boolean;
  upgradeModalCapability: CapabilityName | null;

  setTier: (tier: SubscriptionTier) => void;
  hasCapability: (capability: CapabilityName) => boolean;
  requireCapability: (capability: CapabilityName, onGranted: () => void) => boolean;
  openUpgradeModal: (capability?: CapabilityName) => void;
  closeUpgradeModal: () => void;
}

export const usePremiumStore = create<PremiumState>((set, get) => ({
  tier: 'FREE',
  isUpgradeModalOpen: false,
  upgradeModalCapability: null,

  setTier: (tier) => set({ tier }),

  hasCapability: (capability) => {
    return PermissionEngine.hasCapability(get().tier, capability);
  },

  requireCapability: (capability, onGranted) => {
    const allowed = PermissionEngine.hasCapability(get().tier, capability);
    if (allowed) {
      onGranted();
      return true;
    } else {
      set({ isUpgradeModalOpen: true, upgradeModalCapability: capability });
      return false;
    }
  },

  openUpgradeModal: (capability) => set({ isUpgradeModalOpen: true, upgradeModalCapability: capability || null }),
  closeUpgradeModal: () => set({ isUpgradeModalOpen: false, upgradeModalCapability: null }),
}));
