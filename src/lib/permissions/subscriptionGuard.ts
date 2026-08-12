export type SubscriptionTier = 'FREE' | 'GOLD';

export type SubscriptionCapability =
  | 'VIEW_FULL_PROFILE'
  | 'UNLIMITED_LIKES'
  | 'DIRECT_MESSAGING'
  | 'WHO_LIKED_ME'
  | 'ADVANCED_FILTERS'
  | 'STEALTH_PRIVACY'
  | 'AI_COMPATIBILITY'
  | 'PRIORITY_SUPPORT';

export interface CapabilityMetaData {
  title: string;
  description: string;
  badgeText: string;
}

export class SubscriptionGuardManager {
  private static CAPABILITY_DETAILS: Record<SubscriptionCapability, CapabilityMetaData> = {
    VIEW_FULL_PROFILE: {
      title: 'View Full Profile Details',
      description: 'Unlock comprehensive profile insights, family background, Deen habits, and verified photos.',
      badgeText: 'Gold Exclusive'
    },
    UNLIMITED_LIKES: {
      title: 'Send Unlimited Likes',
      description: 'Connect with as many compatible Muslim singles as you wish without daily limits.',
      badgeText: 'Gold Exclusive'
    },
    DIRECT_MESSAGING: {
      title: 'Direct Matrimonial Messaging',
      description: 'Initiate direct conversations once mutual interest is accepted.',
      badgeText: 'Gold Exclusive'
    },
    WHO_LIKED_ME: {
      title: 'View Who Liked You',
      description: 'See the full list of verified members who have expressed interest in your profile.',
      badgeText: 'Gold Exclusive'
    },
    ADVANCED_FILTERS: {
      title: 'Advanced Deen & Sect Filters',
      description: 'Filter profiles by specific Sect, prayer frequency, halal diet, and marriage timeline.',
      badgeText: 'Gold Exclusive'
    },
    STEALTH_PRIVACY: {
      title: 'Stealth Photo Privacy Control',
      description: 'Browse profiles in stealth mode and share photos only with approved matches.',
      badgeText: 'Gold Exclusive'
    },
    AI_COMPATIBILITY: {
      title: 'AI Value & Deen Analysis',
      description: 'Get deep AI-driven compatibility breakdown based on shared values and life goals.',
      badgeText: 'Gold Exclusive'
    },
    PRIORITY_SUPPORT: {
      title: 'Priority ID Verification & Support',
      description: 'Accelerate profile verification and receive 24/7 dedicated matrimonial assistance.',
      badgeText: 'Gold Exclusive'
    }
  };

  public static hasCapability(tier: SubscriptionTier, capability: SubscriptionCapability): boolean {
    if (tier === 'GOLD') return true;
    return false;
  }

  public static getCapabilityDetails(capability: SubscriptionCapability): CapabilityMetaData {
    return this.CAPABILITY_DETAILS[capability] || {
      title: 'Premium Gold Feature',
      description: 'Upgrade your matrimonial plan to Gold Member to unlock this feature.',
      badgeText: 'Gold Exclusive'
    };
  }
}
