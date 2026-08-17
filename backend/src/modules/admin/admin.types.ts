/**
 * Real DB CHECK constraint on users.account_status (migration
 * 20260812000100). The frontend mock (src/api/member.api.ts,
 * src/domain/member/types.ts) also lists PENDING_APPROVAL/BLOCKED/REPORTED/
 * ARCHIVED — none of those are real account_status values. Flagged as a
 * frontend/backend mismatch (see checkpoint report §11), not invented here.
 */
export type MemberAccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED' | 'BANNED';

/** ADM.001/002 response item — sourced from the admin_member_directory view. */
export interface AdminMemberItem {
  id: string;
  name: string;
  gender: string | null;
  age: number | null;
  location: string | null;
  tier: string; // subscription plan name, 'FREE' if no subscription row exists
  // Real verification_documents.status (or 'NOT_STARTED') — NOT a fabricated
  // "Level N ..." label like the frontend mock's verificationLevel field.
  // Flagged as a frontend mismatch in the checkpoint report.
  verificationLevel: string;
  status: MemberAccountStatus;
  createdAt: string;
  email: string;
  phone: string | null;
  occupation: string | null;
  education: string | null;
  isVerified: boolean;
}

/** ADM.003 request/response. */
export interface UpdateMemberStatusResponse {
  success: boolean;
}

/** ADM.006 response item. */
export interface AdminTransactionItem {
  id: string;
  userId: string;
  userName: string;
  planName: string | null;
  amount: number;
  currency: string;
  gateway: string;
  gatewayTransactionId: string | null;
  status: string;
  createdAt: string;
  description: string | null;
}

/** ADM.010 response item. */
export interface AdminAuditLogItem {
  id: string;
  adminId: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  oldValue: unknown;
  newValue: unknown;
  timestamp: string;
  ipAddress: string | null;
}

/**
 * Profile approval (Stage 5B) — moderation/publication state, DISTINCT from
 * identity verification (verification_documents.status). See
 * docs/STAGE-5B-PROFILE-APPROVAL.md for the full distinction.
 */
export type ProfileApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type ProfileReviewAction = 'APPROVE' | 'REJECT';

export type ProfileRejectionReasonCode =
  | 'INCOMPLETE_INFORMATION'
  | 'INAPPROPRIATE_CONTENT'
  | 'PHOTO_QUALITY_ISSUE'
  | 'SUSPECTED_FAKE_PROFILE'
  | 'POLICY_VIOLATION'
  | 'OTHER';

/** Pending-approval queue item. */
export interface AdminProfileApprovalItem {
  userId: string;
  userName: string;
  gender: string | null;
  completionScore: number;
  approvalStatus: ProfileApprovalStatus;
  createdAt: string;
}

export interface ReviewProfileResponse {
  success: boolean;
  approvalStatus: ProfileApprovalStatus;
}
