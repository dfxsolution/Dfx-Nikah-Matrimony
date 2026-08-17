/**
 * Real backend-backed Admin API client (Stage 13A) — member list/detail/status,
 * transactions (read-only), audit logs (read-only). Verification review is
 * NOT duplicated here — it already has its own real client
 * (`src/features/verification/api/verificationApi.ts`, Stage 8).
 *
 * Exact enums/shapes mirror `backend/src/modules/admin/admin.types.ts`. The
 * old frontend mock (`src/domain/member/types.ts`, `src/api/member.api.ts`)
 * invented status values (PENDING_APPROVAL/BLOCKED/REPORTED/ARCHIVED) that do
 * not exist in the DB's `users.account_status` CHECK constraint — corrected
 * here to the real 4-value enum, per the backend's own flagged mismatch.
 */

import { apiRequest } from '@/lib/api/httpClient';

/** Real DB CHECK constraint on users.account_status (migration 20260812000100). */
export type MemberAccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED' | 'BANNED';

/** ADM.001/002 response item — sourced from the admin_member_directory view. */
export interface AdminMemberItem {
  id: string;
  name: string;
  gender: string | null;
  age: number | null;
  location: string | null;
  tier: string;
  /** Real verification_documents.status (or 'NOT_STARTED') — never a fabricated "Level N" label. */
  verificationLevel: string;
  status: MemberAccountStatus;
  createdAt: string;
  email: string;
  phone: string | null;
  occupation: string | null;
  education: string | null;
  isVerified: boolean;
}

export interface AdminMemberListQuery {
  gender?: 'male' | 'female';
  status?: MemberAccountStatus;
  tier?: string;
  searchQuery?: string;
  page?: number;
  pageSize?: number;
}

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

export interface AdminTransactionsQuery {
  status?: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  page?: number;
  pageSize?: number;
}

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

export interface AdminAuditLogQuery {
  action?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Profile approval (Stage 5B backend addition, integrated Stage 14) —
 * publication/discovery moderation state, DISTINCT from identity
 * verification. Only whole-profile approve/reject exists server-side; there
 * is no granular photo/bio/document sub-approval endpoint.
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

export interface AdminProfileApprovalItem {
  userId: string;
  userName: string;
  gender: string | null;
  completionScore: number;
  approvalStatus: ProfileApprovalStatus;
  createdAt: string;
}

export interface ReviewProfileInput {
  action: ProfileReviewAction;
  reasonCode?: ProfileRejectionReasonCode;
  adminNote?: string;
}

export interface ReviewProfileResponse {
  success: boolean;
  approvalStatus: ProfileApprovalStatus;
}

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

export const adminApi = {
  listMembers: (token: string, query: AdminMemberListQuery = {}) =>
    apiRequest<Paginated<AdminMemberItem>>(`/admin/members${toQueryString(query)}`, { method: 'GET', token }),

  getMemberDetail: (token: string, id: string) =>
    apiRequest<AdminMemberItem>(`/admin/members/${id}`, { method: 'GET', token }),

  updateMemberStatus: (token: string, id: string, input: { status: MemberAccountStatus; reason?: string }) =>
    apiRequest<{ success: boolean }>(`/admin/members/${id}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(input),
    }),

  listTransactions: (token: string, query: AdminTransactionsQuery = {}) =>
    apiRequest<Paginated<AdminTransactionItem>>(`/admin/payments/transactions${toQueryString(query)}`, { method: 'GET', token }),

  listAuditLogs: (token: string, query: AdminAuditLogQuery = {}) =>
    apiRequest<Paginated<AdminAuditLogItem>>(`/admin/audit-logs${toQueryString(query)}`, { method: 'GET', token }),

  listPendingProfileApprovals: (token: string, query: { page?: number; pageSize?: number } = {}) =>
    apiRequest<Paginated<AdminProfileApprovalItem>>(`/admin/profiles/pending${toQueryString(query)}`, { method: 'GET', token }),

  reviewProfile: (token: string, userId: string, input: ReviewProfileInput) =>
    apiRequest<ReviewProfileResponse>(`/admin/profiles/${userId}/review`, {
      method: 'POST',
      token,
      body: JSON.stringify(input),
    }),
};
