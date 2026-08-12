'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import { storefrontInteractionService } from '@/services/storefront/interaction.service';
import { useInteractionStore } from '@/stores/interaction.store';
import { useSubscriptionStore } from '@/features/subscription/store/useSubscriptionStore';
import { useUIStore } from '@/stores/ui.store';

const emptySubscribe = () => () => {};

export function useMatchActions(profileId?: string) {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  const { tier, openUpgradeModal } = useSubscriptionStore();
  const addToast = useUIStore((state) => state.addToast);

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const rawInterestSent = useInteractionStore((state) => (profileId ? state.isInterestSent(profileId) : false));
  const rawLiked = useInteractionStore((state) => (profileId ? state.isLiked(profileId) : false));
  const rawSaved = useInteractionStore((state) => (profileId ? state.isSaved(profileId) : false));
  const rawSkipped = useInteractionStore((state) => (profileId ? state.isSkipped(profileId) : false));
  const rawInterestAccepted = useInteractionStore((state) => (profileId ? state.isInterestAccepted(profileId) : false));
  const rawBlocked = useInteractionStore((state) => (profileId ? state.isBlocked(profileId) : false));

  const isInterestSent = isMounted ? rawInterestSent : false;
  const isLiked = isMounted ? rawLiked : false;
  const isSaved = isMounted ? rawSaved : false;
  const isSkipped = isMounted ? rawSkipped : false;
  const isInterestAccepted = isMounted ? rawInterestAccepted : false;
  const isBlocked = isMounted ? rawBlocked : false;

  /**
   * Handle Send Interest CTA
   */
  const handleSendInterest = useCallback(
    async (targetId?: string, targetName?: string) => {
      const id = targetId || profileId;
      if (!id) return;

      if (useInteractionStore.getState().isInterestSent(id)) {
        addToast(`Interest has already been sent to ${targetName || 'this profile'}.`, 'info');
        return;
      }

      setLoadingAction('interest');
      try {
        const res = await storefrontInteractionService.sendInterest(id);
        if (res.success) {
          addToast(res.message || `Interest sent to ${targetName || 'profile'}!`, 'success');
        } else {
          addToast(res.message || 'Failed to send interest.', 'error');
        }
      } catch {
        addToast('An unexpected error occurred. Please try again.', 'error');
      } finally {
        setLoadingAction(null);
      }
    },
    [profileId, addToast]
  );

  /**
   * Handle Like CTA
   */
  const handleToggleLike = useCallback(
    async (targetId?: string, targetName?: string) => {
      const id = targetId || profileId;
      if (!id) return;

      setLoadingAction('like');
      try {
        const res = await storefrontInteractionService.toggleLike(id);
        if (res.isLiked) {
          addToast(`Liked ${targetName || 'profile'}!`, 'success');
        } else {
          addToast(`Removed ${targetName || 'profile'} from liked.`, 'info');
        }
      } catch {
        addToast('Failed to update like status.', 'error');
      } finally {
        setLoadingAction(null);
      }
    },
    [profileId, addToast]
  );

  /**
   * Handle Skip CTA
   */
  const handleSkip = useCallback(
    async (targetId?: string) => {
      const id = targetId || profileId;
      if (!id) return;

      setLoadingAction('skip');
      try {
        await storefrontInteractionService.skipProfile(id);
        addToast('Recommendation skipped.', 'info');
      } catch {
        addToast('Failed to skip recommendation.', 'error');
      } finally {
        setLoadingAction(null);
      }
    },
    [profileId, addToast]
  );

  /**
   * Handle Save CTA
   */
  const handleToggleSave = useCallback(
    async (targetId?: string, targetName?: string) => {
      const id = targetId || profileId;
      if (!id) return;

      setLoadingAction('save');
      try {
        const res = await storefrontInteractionService.toggleSave(id);
        if (res.isSaved) {
          addToast(`Saved ${targetName || 'profile'} to bookmarks!`, 'success');
        } else {
          addToast(`Removed ${targetName || 'profile'} from saved.`, 'info');
        }
      } catch {
        addToast('Failed to save profile.', 'error');
      } finally {
        setLoadingAction(null);
      }
    },
    [profileId, addToast]
  );

  /**
   * Handle Withdraw Interest CTA
   */
  const handleWithdrawInterest = useCallback(
    async (targetId?: string, targetName?: string) => {
      const id = targetId || profileId;
      if (!id) return;

      setLoadingAction('withdraw');
      try {
        const res = await storefrontInteractionService.withdrawInterest(id);
        if (res.success) {
          addToast(`Withdrew interest for ${targetName || 'profile'}.`, 'info');
        }
      } catch {
        addToast('Failed to withdraw interest.', 'error');
      } finally {
        setLoadingAction(null);
      }
    },
    [profileId, addToast]
  );

  /**
   * Handle Block Profile CTA
   */
  const handleBlockProfile = useCallback(
    async (targetId?: string, targetName?: string) => {
      const id = targetId || profileId;
      if (!id) return;

      setLoadingAction('block');
      try {
        const res = await storefrontInteractionService.blockProfile(id);
        if (res.success) {
          addToast(`Blocked ${targetName || 'member'}.`, 'info');
        }
      } catch {
        addToast('Failed to block member.', 'error');
      } finally {
        setLoadingAction(null);
      }
    },
    [profileId, addToast]
  );

  /**
   * Handle Report Profile CTA
   */
  const handleReportProfile = useCallback(
    async (targetId?: string, targetName?: string, reason?: string) => {
      const id = targetId || profileId;
      if (!id) return;

      setLoadingAction('report');
      try {
        const res = await storefrontInteractionService.reportProfile(id, reason);
        if (res.success) {
          addToast(res.message, 'success');
        }
      } catch {
        addToast('Failed to report profile.', 'error');
      } finally {
        setLoadingAction(null);
      }
    },
    [profileId, addToast]
  );

  /**
   * Premium Guarded Feature Wrapper
   */
  const executePremiumFeature = useCallback(
    (featureName: string, callback: () => void) => {
      if (tier === 'GOLD') {
        callback();
      } else {
        addToast(`${featureName} requires a Premium Gold subscription.`, 'info');
        openUpgradeModal();
      }
    },
    [tier, openUpgradeModal, addToast]
  );

  return {
    loadingAction,
    isInterestSent,
    isInterestAccepted,
    isLiked,
    isSaved,
    isSkipped,
    isBlocked,
    handleSendInterest,
    handleWithdrawInterest,
    handleToggleLike,
    handleSkip,
    handleToggleSave,
    handleBlockProfile,
    handleReportProfile,
    executePremiumFeature,
  };
}
