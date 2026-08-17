import { AdminUserRow, BusinessSettingsRow, FeatureFlagRow } from '../../repositories/super-admin.repository';
import { AdminItem, AdminRole, BusinessSettingsResponse, FeatureFlagResponse, PermissionMatrixResponse } from './super-admin.types';

export function toAdminItem(row: AdminUserRow, user: { first_name: string | null; last_name: string | null; email: string } | undefined): AdminItem {
  return {
    id: row.id,
    userId: row.user_id,
    name: [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || 'Admin',
    email: user?.email ?? '',
    adminRole: row.admin_role as AdminRole,
    adminTitle: row.admin_title,
    isActive: row.is_active,
    assignedAt: row.assigned_at,
    assignedBy: row.assigned_by,
    lastActiveAt: row.last_active_at,
  };
}

export function toFeatureFlagResponse(row: FeatureFlagRow): FeatureFlagResponse {
  return {
    key: row.flag_key,
    description: row.description,
    isEnabled: row.is_enabled,
    updatedAt: row.updated_at,
  };
}

export function toBusinessSettingsResponse(row: BusinessSettingsRow): BusinessSettingsResponse {
  return {
    businessName: row.business_name,
    supportEmail: row.support_email,
    supportPhone: row.support_phone,
    officeAddress: row.office_address,
    primaryColor: row.primary_color,
    secondaryColor: row.secondary_color,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    socialLinks: row.social_links ?? {},
  };
}

/**
 * SUP.003 — a fixed, code-derived description of the ACTUAL enforcement
 * mechanism (RBAC scope, not the 11-role metadata) — see
 * docs/CHECKPOINT-4H-ADMIN.md §2. Not stored anywhere; there is nothing to
 * mutate, hence no corresponding "from DB" mapper input.
 */
export function buildPermissionMatrix(): PermissionMatrixResponse {
  return {
    scopes: [
      { scope: 'MEMBER', description: 'Default scope for every registered user. No admin/super-admin endpoint is reachable.' },
      { scope: 'ADMIN', description: 'Member management, verification review, read-only transactions/audit logs (Checkpoints 4F/4H).' },
      { scope: 'SUPER_ADMIN', description: 'Everything ADMIN can do, plus admin-account management, feature flags, and platform settings (this checkpoint).' },
    ],
    note:
      'Authorization in this codebase is RBAC-only, based on user_roles.scope (MEMBER/ADMIN/SUPER_ADMIN). ' +
      'admin_users.admin_role (the 11-value taxonomy) is descriptive metadata only — no RLS policy or requireScope() call anywhere checks it. ' +
      'This matrix is fixed and not mutable via this API — see the checkpoint report for why a granular permission PATCH was deliberately not built.',
  };
}

/** Never trusted from client input — the ONLY place a SUPER_ADMIN-request's target scope is decided. */
export function scopeForAdminRole(adminRole: AdminRole): 'ADMIN' | 'SUPER_ADMIN' {
  return adminRole === 'SUPER_ADMIN' ? 'SUPER_ADMIN' : 'ADMIN';
}
