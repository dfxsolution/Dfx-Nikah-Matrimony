/**
 * Real backend-backed Super Admin API client (Stage 13B) — SUP.001–005 only.
 * Mirrors `backend/src/modules/super-admin/super-admin.types.ts` exactly.
 * No granular permission editing (SUP.003 is read-only by design — no PATCH
 * exists), no subscription-plan management, no CMS/master-data/AI/monitoring/
 * backups/white-label/Islamic-config — none of those have a backend contract
 * in this module and are deliberately not invented here.
 */

import { apiRequest } from '@/lib/api/httpClient';

/** Exact enum from admin_users.admin_role CHECK constraint. */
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

/** SUP.001 */
export interface PlatformStats {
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

export interface CreateAdminInput {
  userId: string;
  adminRole: AdminRole;
  adminTitle?: string;
}

export interface UpdateAdminInput {
  adminRole?: AdminRole;
  adminTitle?: string;
  isActive?: boolean;
}

/** SUP.003 — read-only fixed RBAC matrix, no mutation exists. */
export interface PermissionMatrix {
  scopes: Array<{ scope: 'MEMBER' | 'ADMIN' | 'SUPER_ADMIN'; description: string }>;
  note: string;
}

/** SUP.004 */
export interface FeatureFlag {
  key: string;
  description: string | null;
  isEnabled: boolean;
  updatedAt: string;
}

export interface UpdateFeatureFlagInput {
  flag: string;
  isEnabled: boolean;
  description?: string;
}

/** SUP.005 */
export interface BusinessSettings {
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

export type UpdateBusinessSettingsInput = Partial<BusinessSettings>;

interface Paginated<T> {
  data: T[];
  total: number;
}

function toQueryString<T extends object>(query: T): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const superAdminApi = {
  getStats: (token: string) => apiRequest<PlatformStats>('/super-admin/stats', { method: 'GET', token }),

  listAdmins: (token: string, query: { page?: number; pageSize?: number } = {}) =>
    apiRequest<Paginated<AdminItem>>(`/super-admin/admins${toQueryString(query)}`, { method: 'GET', token }),

  createAdmin: (token: string, input: CreateAdminInput) =>
    apiRequest<AdminItem>('/super-admin/admins', { method: 'POST', token, body: JSON.stringify(input) }),

  getAdminDetail: (token: string, id: string) =>
    apiRequest<AdminItem>(`/super-admin/admins/${id}`, { method: 'GET', token }),

  updateAdmin: (token: string, id: string, input: UpdateAdminInput) =>
    apiRequest<AdminItem>(`/super-admin/admins/${id}`, { method: 'PATCH', token, body: JSON.stringify(input) }),

  deactivateAdmin: (token: string, id: string) =>
    apiRequest<{ success: boolean }>(`/super-admin/admins/${id}`, { method: 'DELETE', token }),

  getPermissions: (token: string) => apiRequest<PermissionMatrix>('/super-admin/permissions', { method: 'GET', token }),

  listFeatureFlags: (token: string) => apiRequest<FeatureFlag[]>('/super-admin/feature-flags', { method: 'GET', token }),

  updateFeatureFlag: (token: string, input: UpdateFeatureFlagInput) =>
    apiRequest<FeatureFlag>('/super-admin/feature-flags', { method: 'PATCH', token, body: JSON.stringify(input) }),

  getBusinessSettings: (token: string) => apiRequest<BusinessSettings>('/super-admin/settings/business', { method: 'GET', token }),

  updateBusinessSettings: (token: string, input: UpdateBusinessSettingsInput) =>
    apiRequest<BusinessSettings>('/super-admin/settings/business', { method: 'PATCH', token, body: JSON.stringify(input) }),
};
