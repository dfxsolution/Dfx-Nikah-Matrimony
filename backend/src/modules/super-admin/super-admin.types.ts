/** Exact enum from admin_users.admin_role CHECK constraint (migration 20260812000800). */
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

/** SUP.001 response. */
export interface PlatformStatsResponse {
  totalUsers: number;
  totalAdmins: number;
  activeSubscriptions: number;
  monthlyRevenue: number;
  totalVerified: number;
  blockedUsers: number;
}

/** SUP.002 response item. */
export interface AdminItem {
  id: string;
  userId: string;
  name: string;
  email: string;
  adminRole: AdminRole;
  adminTitle: string | null;
  isActive: boolean;
  assignedAt: string;
  assignedBy: string | null;
  lastActiveAt: string | null;
}

/**
 * SUP.003 — read-only. Checkpoint 4H's own finding stands: authorization is
 * RBAC-only (ADMIN/SUPER_ADMIN scope), never the 11-role metadata. This
 * response documents that fixed matrix; there is no mutable per-role
 * permission store to PATCH (see super-admin.service.ts for why PATCH is
 * deliberately not implemented).
 */
export interface PermissionMatrixResponse {
  scopes: Array<{
    scope: 'MEMBER' | 'ADMIN' | 'SUPER_ADMIN';
    description: string;
  }>;
  note: string;
}

/** SUP.004 response item. */
export interface FeatureFlagResponse {
  key: string;
  description: string | null;
  isEnabled: boolean;
  updatedAt: string;
}

/** SUP.005 response. */
export interface BusinessSettingsResponse {
  businessName: string | null;
  supportEmail: string | null;
  supportPhone: string | null;
  officeAddress: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  socialLinks: Record<string, string>;
}
