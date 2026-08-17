import { getServiceRoleClient, getUserClient } from '../../config/supabase';
import { AppError, ConflictError, NotFoundError, ValidationError } from '../../errors/AppError';
import * as repo from '../../repositories/super-admin.repository';
import { getUserById } from '../../repositories/user.repository';
import { buildPermissionMatrix, scopeForAdminRole, toAdminItem, toBusinessSettingsResponse, toFeatureFlagResponse } from './super-admin.mapper';
import {
  AdminItem,
  BusinessSettingsResponse,
  FeatureFlagResponse,
  PermissionMatrixResponse,
  PlatformStatsResponse,
} from './super-admin.types';
import { CreateAdminInput, UpdateAdminInput, UpdateBusinessSettingsInput, UpdateFeatureFlagInput } from './super-admin.validation';

async function writeAuditLog(adminId: string, action: string, entityType: string, entityId: string, oldValue: unknown, newValue: unknown): Promise<void> {
  // Service-role is the ONLY client that can insert into audit_logs
  // ("Service role logs audit events" — migration 20260812000800, unchanged
  // since 3B). Same narrow, documented exception used in every prior
  // checkpoint's admin-action logging (4F, 4H).
  const { error } = await getServiceRoleClient()
    .from('audit_logs')
    .insert({ admin_id: adminId, action, entity_type: entityType, entity_id: entityId, old_value: oldValue, new_value: newValue });
  if (error) throw new AppError('Failed to write audit log', 500, 'AUDIT_LOG_FAILED');
}

/** SUP.001 — read-only, caller's own SUPER_ADMIN-scoped client (see repository comment: no service-role needed). */
export async function getPlatformStats(accessToken: string): Promise<PlatformStatsResponse> {
  const client = getUserClient(accessToken);
  return repo.getPlatformStats(client);
}

/** SUP.002 (GET, list). */
export async function listAdmins(accessToken: string, page: number, pageSize: number): Promise<{ data: AdminItem[]; total: number }> {
  const client = getUserClient(accessToken);
  const { rows, total } = await repo.listAdmins(client, page, pageSize);
  if (rows.length === 0) return { data: [], total };

  // getUserById (not the cross-user-safe fetchUsersByIds) is deliberate here
  // — a SUPER_ADMIN managing admins legitimately needs each admin's email,
  // and "Admins view all users" RLS already grants this read in full.
  const data = await Promise.all(
    rows.map(async (row) => {
      const user = await getUserById(client, row.user_id);
      return toAdminItem(row, user ? { first_name: user.first_name, last_name: user.last_name, email: user.email } : undefined);
    }),
  );
  return { data, total };
}

/** SUP.002 (GET, detail). */
export async function getAdminDetail(accessToken: string, adminId: string): Promise<AdminItem> {
  const client = getUserClient(accessToken);
  const row = await repo.findAdminById(client, adminId);
  if (!row) throw new NotFoundError('Admin not found');
  const user = await getUserById(client, row.user_id);
  return toAdminItem(row, user ? { first_name: user.first_name, last_name: user.last_name, email: user.email } : undefined);
}

/**
 * SUP.002 (POST, create). Promotes an EXISTING registered member — see
 * super-admin.validation.ts for why (no invite/email system exists).
 * `scope` is NEVER read from the request; it is derived exclusively from
 * `adminRole` via scopeForAdminRole() — this is what makes
 * `{"role":"SUPER_ADMIN"}`-style self-escalation structurally impossible:
 * there is no code path anywhere that reads a scope/role value from
 * anything other than a value THIS function computed itself.
 */
export async function createAdmin(accessToken: string, callerId: string, input: CreateAdminInput): Promise<AdminItem> {
  const client = getUserClient(accessToken);

  const targetUser = await getUserById(client, input.userId);
  if (!targetUser) {
    throw new NotFoundError('User not found');
  }

  const scope = scopeForAdminRole(input.adminRole);

  let row;
  try {
    // admin_users has "Super admin manages admin users" (FOR ALL) — the
    // caller's OWN client can insert directly; RLS is what actually grants
    // this, not an elevated check performed here.
    row = await repo.insertAdmin(client, {
      user_id: input.userId,
      admin_role: input.adminRole,
      admin_title: input.adminTitle ?? null,
      assigned_by: callerId,
    });
  } catch (err) {
    const pgError = err as { code?: string };
    if (pgError?.code === '23505') {
      throw new ConflictError('This user is already an admin');
    }
    throw err;
  }

  // The one narrow service-role use in this module — see repository comment.
  await repo.updateUserRoleScope(getServiceRoleClient(), input.userId, scope);

  await writeAuditLog(callerId, 'CREATE_ADMIN', 'admin_users', row.id, null, { userId: input.userId, adminRole: input.adminRole, scope });

  return toAdminItem(row, { first_name: targetUser.first_name, last_name: targetUser.last_name, email: targetUser.email });
}

/**
 * SUP.002 (PATCH, update) — self-escalation protection (instruction #5).
 * Every field accepted (adminRole, adminTitle, isActive) comes from a
 * closed, validated enum/boolean — never an arbitrary string. The
 * last-active-SUPER_ADMIN check below is the one genuine safety rule this
 * checkpoint adds beyond "only SUPER_ADMIN can call this at all" (already
 * enforced by requireScope): it prevents the platform from ever ending up
 * with zero active super admins, whether that would happen by accident or
 * by a malicious/compromised super-admin session deliberately locking
 * everyone else out.
 */
export async function updateAdmin(accessToken: string, callerId: string, adminId: string, input: UpdateAdminInput): Promise<AdminItem> {
  const client = getUserClient(accessToken);

  const target = await repo.findAdminById(client, adminId);
  if (!target) {
    throw new NotFoundError('Admin not found');
  }

  const isSelf = target.user_id === callerId;
  const wouldDeactivate = input.isActive === false;
  const wouldDemoteFromSuperAdmin = input.adminRole !== undefined && target.admin_role === 'SUPER_ADMIN' && input.adminRole !== 'SUPER_ADMIN';

  if (isSelf && (wouldDeactivate || wouldDemoteFromSuperAdmin) && target.admin_role === 'SUPER_ADMIN' && target.is_active) {
    const activeSuperAdmins = await repo.countEffectiveSuperAdmins(client);
    if (activeSuperAdmins <= 1) {
      throw new ConflictError('Cannot deactivate or demote the last active SUPER_ADMIN — promote another admin first');
    }
  }

  const fields: Record<string, unknown> = {};
  if (input.adminRole !== undefined) fields.admin_role = input.adminRole;
  if (input.adminTitle !== undefined) fields.admin_title = input.adminTitle;
  if (input.isActive !== undefined) fields.is_active = input.isActive;

  const updated = await repo.updateAdmin(client, adminId, fields);
  if (!updated) {
    throw new NotFoundError('Admin not found');
  }

  if (input.adminRole !== undefined) {
    const scope = scopeForAdminRole(input.adminRole);
    await repo.updateUserRoleScope(getServiceRoleClient(), target.user_id, scope);
  }

  await writeAuditLog(callerId, 'UPDATE_ADMIN', 'admin_users', adminId, {
    adminRole: target.admin_role,
    adminTitle: target.admin_title,
    isActive: target.is_active,
  }, fields);

  const user = await getUserById(client, target.user_id);
  return toAdminItem(updated, user ? { first_name: user.first_name, last_name: user.last_name, email: user.email } : undefined);
}

/**
 * SUP.002 (DELETE) — interpreted as full revocation (instruction #6:
 * "prefer lifecycle states... do not delete administrator records
 * unnecessarily"), NOT a hard row delete. Deactivates admin_users AND
 * downgrades user_roles.scope back to MEMBER — a real, effective access
 * revocation, while the admin_users row itself remains for audit history.
 * Same last-active-SUPER_ADMIN protection as updateAdmin().
 */
export async function deactivateAdmin(accessToken: string, callerId: string, adminId: string): Promise<void> {
  const client = getUserClient(accessToken);

  const target = await repo.findAdminById(client, adminId);
  if (!target) {
    throw new NotFoundError('Admin not found');
  }

  if (target.user_id === callerId && target.admin_role === 'SUPER_ADMIN' && target.is_active) {
    const activeSuperAdmins = await repo.countEffectiveSuperAdmins(client);
    if (activeSuperAdmins <= 1) {
      throw new ConflictError('Cannot remove the last active SUPER_ADMIN — promote another admin first');
    }
  }

  const updated = await repo.updateAdmin(client, adminId, { is_active: false });
  if (!updated) {
    throw new NotFoundError('Admin not found');
  }

  await repo.updateUserRoleScope(getServiceRoleClient(), target.user_id, 'MEMBER');

  await writeAuditLog(callerId, 'DELETE_ADMIN', 'admin_users', adminId, { isActive: target.is_active, adminRole: target.admin_role }, { isActive: false, scope: 'MEMBER' });
}

/**
 * SUP.003 — read-only by design. See super-admin.mapper.ts's
 * buildPermissionMatrix() docstring: implementing a PATCH here would mean
 * introducing exactly the granular, per-permission mutation system this
 * checkpoint's own instructions explicitly forbid ("Do NOT suddenly
 * introduce a granular permission system"). Documented as a deliberate
 * scope decision, not a silently-skipped requirement.
 */
export function getPermissionMatrix(): PermissionMatrixResponse {
  return buildPermissionMatrix();
}

/** SUP.004 (GET). */
export async function listFeatureFlags(accessToken: string): Promise<FeatureFlagResponse[]> {
  const client = getUserClient(accessToken);
  const rows = await repo.listFeatureFlags(client);
  return rows.map(toFeatureFlagResponse);
}

/** SUP.004 (PATCH) — upserts by flag key; caller's own SUPER_ADMIN-scoped client (RLS: "Super admins manage feature flags"). */
export async function updateFeatureFlag(accessToken: string, callerId: string, input: UpdateFeatureFlagInput): Promise<FeatureFlagResponse> {
  const client = getUserClient(accessToken);
  const existing = await repo.findFeatureFlagByKey(client, input.flag);

  const row = await repo.upsertFeatureFlag(client, {
    flag_key: input.flag,
    description: input.description ?? existing?.description ?? null,
    is_enabled: input.isEnabled,
    updated_by: callerId,
  });

  await writeAuditLog(
    callerId,
    'UPDATE_FEATURE_FLAG',
    'feature_flags',
    row.id,
    existing ? { isEnabled: existing.is_enabled } : null,
    { flag: input.flag, isEnabled: input.isEnabled },
  );

  return toFeatureFlagResponse(row);
}

/** SUP.005 (GET). */
export async function getBusinessSettings(accessToken: string): Promise<BusinessSettingsResponse> {
  const client = getUserClient(accessToken);
  const row = await repo.getBusinessSettings(client);
  return toBusinessSettingsResponse(row);
}

/** SUP.005 (PATCH) — caller's own SUPER_ADMIN-scoped client (RLS: "Super admins manage business settings"). */
export async function updateBusinessSettings(accessToken: string, callerId: string, input: UpdateBusinessSettingsInput): Promise<BusinessSettingsResponse> {
  const client = getUserClient(accessToken);
  const before = await repo.getBusinessSettings(client);

  const fields: Record<string, unknown> = { updated_by: callerId };
  if (input.businessName !== undefined) fields.business_name = input.businessName;
  if (input.supportEmail !== undefined) fields.support_email = input.supportEmail;
  if (input.supportPhone !== undefined) fields.support_phone = input.supportPhone;
  if (input.officeAddress !== undefined) fields.office_address = input.officeAddress;
  if (input.primaryColor !== undefined) fields.primary_color = input.primaryColor;
  if (input.secondaryColor !== undefined) fields.secondary_color = input.secondaryColor;
  if (input.seoTitle !== undefined) fields.seo_title = input.seoTitle;
  if (input.seoDescription !== undefined) fields.seo_description = input.seoDescription;
  if (input.socialLinks !== undefined) fields.social_links = input.socialLinks;

  if (Object.keys(fields).length === 1) {
    throw new ValidationError('At least one settings field is required');
  }

  const updated = await repo.updateBusinessSettings(client, fields);

  await writeAuditLog(callerId, 'UPDATE_PLATFORM_SETTINGS', 'business_settings', '1', before, fields);

  return toBusinessSettingsResponse(updated);
}
