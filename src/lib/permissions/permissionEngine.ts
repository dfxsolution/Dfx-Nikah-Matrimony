export type SubscriptionTier = 'FREE' | 'GOLD' | 'PLATINUM' | 'ADMIN';

export type AdminRole =
  | 'SUPER_ADMIN'
  | 'PLATFORM_ADMIN'
  | 'OPERATIONS_ADMIN'
  | 'VERIFICATION_TEAM'
  | 'TRUST_SAFETY_MODERATOR'
  | 'CUSTOMER_SUPPORT'
  | 'FINANCE_ADMIN'
  | 'MARKETING_ADMIN'
  | 'CMS_MANAGER'
  | 'ANALYTICS_ADMIN'
  | 'READ_ONLY_ADMIN';

export type InterestLifecycleStatus = 
  | 'NONE'
  | 'PENDING_SENT'
  | 'PENDING_RECEIVED'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'BLOCKED'
  | 'UNMATCHED';

export type CapabilityName =
  | 'VIEW_FULL_PROFILE'
  | 'WHO_LIKED_ME'
  | 'ADVANCED_FILTERS'
  | 'STEALTH_PRIVACY'
  | 'AI_VALUE_ANALYSIS'
  | 'UNLIMITED_PHOTOS'
  | 'DIRECT_MESSAGE'
  | 'SEE_CONTACT_INFO';

export interface PermissionContext {
  userTier: SubscriptionTier;
  targetProfileId?: string;
  interestStatus?: InterestLifecycleStatus;
  isMutualMatch?: boolean;
  adminRole?: AdminRole;
}

export class PermissionEngine {
  private static tierRank: Record<SubscriptionTier, number> = {
    FREE: 1,
    GOLD: 2,
    PLATINUM: 3,
    ADMIN: 4,
  };

  public static isAtLeast(userTier: SubscriptionTier, minTier: SubscriptionTier): boolean {
    return this.tierRank[userTier] >= this.tierRank[minTier];
  }

  public static canViewProfile(ctx: PermissionContext): boolean {
    return true; // All authenticated users can view basic profiles
  }

  public static canViewUnlimitedPhotos(ctx: PermissionContext): boolean {
    return this.isAtLeast(ctx.userTier, 'GOLD');
  }

  public static canSendInterest(ctx: PermissionContext): boolean {
    if (ctx.interestStatus === 'BLOCKED') return false;
    return ctx.interestStatus === 'NONE' || ctx.interestStatus === 'DECLINED' || ctx.interestStatus === 'CANCELLED';
  }

  public static canMessage(ctx: PermissionContext): boolean {
    const isMutual = ctx.interestStatus === 'ACCEPTED';
    const isGoldOrAbove = this.isAtLeast(ctx.userTier, 'GOLD');
    return isMutual && isGoldOrAbove;
  }

  public static canSeeContact(ctx: PermissionContext): boolean {
    return ctx.userTier === 'PLATINUM' || ctx.userTier === 'ADMIN';
  }

  public static canDeleteConversation(ctx: PermissionContext): boolean {
    return true;
  }

  public static canReport(ctx: PermissionContext): boolean {
    return true;
  }

  public static canBlock(ctx: PermissionContext): boolean {
    return true;
  }

  public static hasCapability(userTier: SubscriptionTier, capability: CapabilityName): boolean {
    switch (capability) {
      case 'VIEW_FULL_PROFILE':
      case 'WHO_LIKED_ME':
      case 'ADVANCED_FILTERS':
      case 'STEALTH_PRIVACY':
      case 'AI_VALUE_ANALYSIS':
      case 'UNLIMITED_PHOTOS':
      case 'DIRECT_MESSAGE':
        return this.isAtLeast(userTier, 'GOLD');
      case 'SEE_CONTACT_INFO':
        return this.isAtLeast(userTier, 'PLATINUM');
      default:
        return false;
    }
  }

  // --- Enterprise Admin Capability Enforcement Matrix ---

  public static isSuperAdmin(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN';
  }

  public static isReadOnly(role?: AdminRole): boolean {
    return role === 'READ_ONLY_ADMIN';
  }

  public static canManageTenants(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN';
  }

  public static canManageSecurity(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN';
  }

  public static canManageSystemSettings(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageWorkflows(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageMasterData(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageCommunications(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'MARKETING_ADMIN' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageSupport(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'CUSTOMER_SUPPORT' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageCompliance(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'VERIFICATION_TEAM';
  }

  public static canManageDataGovernance(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN';
  }

  public static canManageDisasterRecovery(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN';
  }

  public static canManageScheduler(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageTheme(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'CMS_MANAGER';
  }

  public static canManageDesignSystem(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN';
  }

  public static canManageNavigation(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'CMS_MANAGER';
  }

  public static canManageLocalization(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'CMS_MANAGER';
  }

  public static canPublishTheme(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN';
  }

  public static canRollbackTheme(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN';
  }

  public static canManageMedia(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'CMS_MANAGER' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageBackups(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN';
  }

  public static canManageReleases(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN';
  }

  public static canManageSearch(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageAI(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'ANALYTICS_ADMIN';
  }

  public static canManageMonitoring(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageIntegrations(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN';
  }

  public static canAccessDevTools(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN';
  }

  public static canApproveVerification(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'VERIFICATION_TEAM' || role === 'OPERATIONS_ADMIN';
  }

  public static canModerateChat(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'TRUST_SAFETY_MODERATOR' || role === 'OPERATIONS_ADMIN';
  }

  public static canManageFinance(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'FINANCE_ADMIN';
  }

  public static canManageCMS(role?: AdminRole): boolean {
    return role === 'SUPER_ADMIN' || role === 'CMS_MANAGER' || role === 'MARKETING_ADMIN';
  }

  public static canAccessAdmin(role?: string): boolean {
    return role === 'ADMIN' || role === 'SUPER_ADMIN';
  }

  public static canAccessSuperAdmin(role?: string): boolean {
    return role === 'SUPER_ADMIN';
  }
}

