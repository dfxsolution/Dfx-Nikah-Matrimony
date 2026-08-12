/**
 * DFX Nikah Storefront Analytics Event Tracking Service
 */

export type AnalyticsEventType = 
  | 'interest_sent'
  | 'profile_liked'
  | 'profile_unliked'
  | 'profile_skipped'
  | 'profile_saved'
  | 'interest_withdrawn'
  | 'profile_blocked'
  | 'profile_reported'
  | 'profile_viewed'
  | 'premium_clicked'
  | 'story_opened'
  | 'article_opened'
  | 'visitors_revealed';

export interface AnalyticsEventMetadata {
  profileId?: string;
  sourcePage?: string;
  plan?: string;
  [key: string]: unknown;
}

class AnalyticsService {
  /**
   * Track storefront interaction event
   */
  public trackEvent(eventType: AnalyticsEventType, metadata?: AnalyticsEventMetadata): void {
    if (process.env.NODE_ENV === 'development') {
      // Clean silent telemetry in dev
    }
    // Future backend analytics pipeline dispatch (Segment, PostHog, Mixpanel, custom telemetry)
  }
}

export const analyticsService = new AnalyticsService();
