import { analyticsService } from './analytics.service';
import { useInteractionStore } from '@/stores/interaction.store';

export interface InteractionResponse {
  success: boolean;
  message: string;
  statusCode?: number;
  data?: unknown;
}

class StorefrontInteractionService {
  /**
   * Send Interest to a member profile
   */
  public async sendInterest(profileId: string): Promise<InteractionResponse> {
    // 1. Duplicate check
    const store = useInteractionStore.getState();
    if (store.isInterestSent(profileId)) {
      return {
        success: false,
        statusCode: 409,
        message: 'Interest has already been sent to this profile.',
      };
    }

    // 2. Simulate API request latency
    await new Promise((resolve) => setTimeout(resolve, 450));

    // 3. Mark in state store
    store.markInterestSent(profileId);

    // 4. Track telemetry analytics
    analyticsService.trackEvent('interest_sent', { profileId });

    return {
      success: true,
      statusCode: 200,
      message: 'Interest sent successfully! They will be notified.',
    };
  }

  /**
   * Toggle Like status on a member profile
   */
  public async toggleLike(profileId: string): Promise<{ success: boolean; isLiked: boolean; message: string }> {
    const store = useInteractionStore.getState();
    const nextState = store.toggleLike(profileId);

    analyticsService.trackEvent(nextState ? 'profile_liked' : 'profile_unliked', { profileId });

    return {
      success: true,
      isLiked: nextState,
      message: nextState ? 'Added to your liked profiles.' : 'Removed from liked profiles.',
    };
  }

  /**
   * Skip recommendation card
   */
  public async skipProfile(profileId: string): Promise<InteractionResponse> {
    const store = useInteractionStore.getState();
    store.skipProfile(profileId);

    analyticsService.trackEvent('profile_skipped', { profileId });

    return {
      success: true,
      statusCode: 200,
      message: 'Recommendation skipped.',
    };
  }

  /**
   * Toggle Saved / Bookmarked profile status
   */
  public async toggleSave(profileId: string): Promise<{ success: boolean; isSaved: boolean; message: string }> {
    const store = useInteractionStore.getState();
    const nextState = store.toggleSave(profileId);

    analyticsService.trackEvent('profile_saved', { profileId });

    return {
      success: true,
      isSaved: nextState,
      message: nextState ? 'Profile saved to your bookmarks.' : 'Profile removed from bookmarks.',
    };
  }

  /**
   * Withdraw Interest from a member profile
   */
  public async withdrawInterest(profileId: string): Promise<InteractionResponse> {
    const store = useInteractionStore.getState();
    store.withdrawInterest(profileId);
    analyticsService.trackEvent('interest_withdrawn', { profileId });

    return {
      success: true,
      statusCode: 200,
      message: 'Interest withdrawn successfully.',
    };
  }

  /**
   * Block member profile
   */
  public async blockProfile(profileId: string): Promise<InteractionResponse> {
    const store = useInteractionStore.getState();
    store.blockProfile(profileId);
    analyticsService.trackEvent('profile_blocked', { profileId });

    return {
      success: true,
      statusCode: 200,
      message: 'Member has been blocked.',
    };
  }

  /**
   * Report member profile
   */
  public async reportProfile(profileId: string, reason?: string): Promise<InteractionResponse> {
    const store = useInteractionStore.getState();
    store.reportProfile(profileId, reason);
    analyticsService.trackEvent('profile_reported', { profileId, reason });

    return {
      success: true,
      statusCode: 200,
      message: 'Report submitted successfully. Our moderation team will review.',
    };
  }
}

export const storefrontInteractionService = new StorefrontInteractionService();
