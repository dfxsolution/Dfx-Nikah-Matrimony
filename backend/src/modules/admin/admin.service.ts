import { getServiceRoleClient, getUserClient } from '../../config/supabase';
import { AppError, ConflictError, NotFoundError } from '../../errors/AppError';
import * as repo from '../../repositories/admin.repository';
import * as profileRepo from '../../repositories/profile.repository';
import { fetchUsersByIds } from '../../repositories/matching.repository';
import { toAuditLogItem, toMemberItem, toProfileApprovalItem, toTransactionItem } from './admin.mapper';
import {
  AdminAuditLogItem,
  AdminMemberItem,
  AdminProfileApprovalItem,
  AdminTransactionItem,
  ReviewProfileResponse,
  UpdateMemberStatusResponse,
} from './admin.types';
import { AuditLogQuery, MemberListQuery, ProfileApprovalQuery, ReviewProfileInput, TransactionsQuery, UpdateMemberStatusInput } from './admin.validation';

/**
 * Status change -> audit action mapping. BANNED falls back to the generic
 * UPDATE_USER action: no dedicated "BAN_USER" value exists in the
 * audit_logs.action CHECK constraint, and no admin UI action found in this
 * checkpoint's audit actually wires a transition to BANNED (the real
 * Members page only wires ACTIVE <-> SUSPENDED via Suspend/Activate) — not
 * worth an additive migration for a transition nothing currently triggers.
 */
const STATUS_TO_AUDIT_ACTION: Record<string, string> = {
  SUSPENDED: 'BLOCK_USER',
  ACTIVE: 'UNBLOCK_USER',
  DELETED: 'DELETE_USER',
  BANNED: 'UPDATE_USER',
};

/** ADM.001 — list, sourced entirely from admin_member_directory (see repository header). */
export async function listMembers(accessToken: string, query: MemberListQuery): Promise<{ data: AdminMemberItem[]; total: number }> {
  const client = getUserClient(accessToken);
  const { rows, total } = await repo.listMembers(client, query);
  return { data: rows.map(toMemberItem), total };
}

/** ADM.002 — detail. RLS decides existence; a member id an admin has no visibility path to is indistinguishable from a nonexistent one (no existence leak beyond what "admin sees everyone" already implies). */
export async function getMemberDetail(accessToken: string, targetUserId: string): Promise<AdminMemberItem> {
  const client = getUserClient(accessToken);
  const row = await repo.findMemberDirectoryRow(client, targetUserId);
  if (!row) {
    throw new NotFoundError('Member not found');
  }
  return toMemberItem(row);
}

/**
 * ADM.003 — status change. Never trusts a role/adminId from the request;
 * `adminId` is the caller's own id from requireAuth's JWT-verified lookup.
 * See repository header for why the actual write uses service-role.
 */
export async function updateMemberStatus(
  accessToken: string,
  adminId: string,
  targetUserId: string,
  input: UpdateMemberStatusInput,
): Promise<UpdateMemberStatusResponse> {
  const client = getUserClient(accessToken);
  const current = await repo.findMemberAccountStatus(client, targetUserId);
  if (!current) {
    throw new NotFoundError('Member not found');
  }
  if (current.account_status === input.status) {
    throw new ConflictError(`Member is already ${input.status}`);
  }

  const updated = await repo.updateMemberStatus(getServiceRoleClient(), targetUserId, input.status);
  if (!updated) {
    throw new NotFoundError('Member not found'); // raced with a delete between the read above and this write
  }

  await getServiceRoleClient()
    .from('audit_logs')
    .insert({
      admin_id: adminId,
      action: STATUS_TO_AUDIT_ACTION[input.status] ?? 'UPDATE_USER',
      entity_type: 'users',
      entity_id: targetUserId,
      old_value: { status: current.account_status },
      new_value: { status: input.status, reason: input.reason ?? null },
    })
    .then(({ error }) => {
      if (error) throw new AppError('Failed to write audit log', 500, 'AUDIT_LOG_FAILED');
    });

  return { success: true };
}

/**
 * ADM.006 — read-only. No Payments checkpoint exists yet, so this will
 * genuinely be empty/sparse until real transactions exist — it is not
 * seeded with fake data. Uses the admin's own client (RLS: "Admins view
 * transactions"), never service-role, since this is a pure read.
 */
export async function listTransactions(accessToken: string, query: TransactionsQuery): Promise<{ data: AdminTransactionItem[]; total: number }> {
  const client = getUserClient(accessToken);
  const { rows, total } = await repo.listTransactions(client, query);
  if (rows.length === 0) return { data: [], total };

  const userIds = [...new Set(rows.map((r) => r.user_id))];
  const subscriptionIds = [...new Set(rows.map((r) => r.subscription_id).filter((id): id is string => Boolean(id)))];

  const [usersMap, planNameMap] = await Promise.all([
    fetchUsersByIds(client, userIds),
    repo.findPlanNamesForSubscriptions(client, subscriptionIds),
  ]);

  const data = rows.map((row) => {
    const user = usersMap.get(row.user_id);
    const userName = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || 'Member';
    const planName = row.subscription_id ? planNameMap.get(row.subscription_id) ?? null : null;
    return toTransactionItem(row, userName, planName);
  });

  return { data, total };
}

/** ADM.010 — read-only. Members can never reach this: no member-scoped SELECT policy exists on audit_logs at all (only "Admins view audit logs"). */
export async function listAuditLogs(accessToken: string, query: AuditLogQuery): Promise<{ data: AdminAuditLogItem[]; total: number }> {
  const client = getUserClient(accessToken);
  const { rows, total } = await repo.listAuditLogs(client, query);
  return { data: rows.map(toAuditLogItem), total };
}

// ---------------------------------------------------------------------------
// Profile approval (Stage 5B) — moderation/publication state, DISTINCT from
// identity verification. See docs/STAGE-5B-PROFILE-APPROVAL.md.
// ---------------------------------------------------------------------------

const PROFILE_ACTION_TO_STATUS: Record<'APPROVE' | 'REJECT', 'APPROVED' | 'REJECTED'> = {
  APPROVE: 'APPROVED',
  REJECT: 'REJECTED',
};

const PROFILE_ACTION_TO_AUDIT: Record<'APPROVE' | 'REJECT', string> = {
  APPROVE: 'APPROVE_PROFILE',
  REJECT: 'REJECT_PROFILE',
};

/**
 * List profiles awaiting approval. Admin's OWN client — RLS ("Admins view
 * all profiles") is what actually grants this, not an elevated check here.
 */
export async function listPendingProfileApprovals(
  accessToken: string,
  query: ProfileApprovalQuery,
): Promise<{ data: AdminProfileApprovalItem[]; total: number }> {
  const client = getUserClient(accessToken);
  const { rows, total } = await profileRepo.listPendingApprovals(client, query);
  if (rows.length === 0) return { data: [], total };

  const usersMap = await fetchUsersByIds(client, rows.map((r) => r.user_id));
  const data = rows.map((row) => {
    const user = usersMap.get(row.user_id);
    const userName = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || 'Member';
    return toProfileApprovalItem(row, userName);
  });

  return { data, total };
}

/**
 * Approve/reject a profile (ADM approval workflow, Stage 5B).
 *
 * The actual write uses the ADMIN'S OWN client — the pre-existing "Admins
 * approve profiles" RLS UPDATE policy (migration 20260812000200) already
 * grants this; no service-role, no RLS change. Optimistic-concurrency
 * guarded exactly like verification.service.ts::adminReview: the WHERE
 * clause requires approval_status still equal PENDING, so two admins
 * racing to review the same profile can't both "win".
 *
 * The acting admin id is always the caller's own JWT-derived id
 * (`adminId` parameter, sourced from requireAuth in the controller) — never
 * taken from the request body.
 */
export async function reviewProfile(
  accessToken: string,
  adminId: string,
  targetUserId: string,
  input: ReviewProfileInput,
): Promise<ReviewProfileResponse> {
  const client = getUserClient(accessToken);

  const current = await profileRepo.findApprovalStatus(client, targetUserId);
  if (!current) {
    throw new NotFoundError('Profile not found');
  }
  if (current.approval_status !== 'PENDING') {
    throw new ConflictError(`This profile is not awaiting approval (current status: ${current.approval_status ?? 'none'})`);
  }

  const newStatus = PROFILE_ACTION_TO_STATUS[input.action];
  const fields: Record<string, unknown> = {
    approval_status: newStatus,
    is_profile_approved: input.action === 'APPROVE',
    approval_reason_code: input.action === 'REJECT' ? input.reasonCode : null,
    approval_admin_notes: input.adminNote ?? null,
    approval_rejected_by: input.action === 'REJECT' ? adminId : null,
    approval_rejected_at: input.action === 'REJECT' ? new Date().toISOString() : null,
  };

  const updated = await profileRepo.reviewProfileApproval(client, targetUserId, 'PENDING', fields);
  if (!updated) {
    throw new ConflictError('This profile was already reviewed by another admin');
  }

  // Audit trail: service-role is the only client that can insert into
  // audit_logs ("Service role logs audit events") — same narrow, documented
  // exception used everywhere else in this codebase (see updateMemberStatus
  // above, and verification.service.ts::adminReview). The actual review
  // WRITE already happened through the admin's own RLS-scoped client above;
  // this insert only records that it happened.
  await getServiceRoleClient()
    .from('audit_logs')
    .insert({
      admin_id: adminId,
      action: PROFILE_ACTION_TO_AUDIT[input.action],
      entity_type: 'user_profiles',
      entity_id: targetUserId,
      old_value: { approvalStatus: current.approval_status },
      new_value: { approvalStatus: newStatus, reasonCode: input.reasonCode ?? null },
    })
    .then(({ error }) => {
      if (error) throw new AppError('Failed to write audit log', 500, 'AUDIT_LOG_FAILED');
    });

  return { success: true, approvalStatus: newStatus };
}
