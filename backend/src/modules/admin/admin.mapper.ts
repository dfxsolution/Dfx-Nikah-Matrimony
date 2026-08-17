import { AdminMemberDirectoryRow, AuditLogRow, TransactionRow } from '../../repositories/admin.repository';
import { ProfileApprovalQueueRow } from '../../repositories/profile.repository';
import { AdminAuditLogItem, AdminMemberItem, AdminProfileApprovalItem, AdminTransactionItem, MemberAccountStatus, ProfileApprovalStatus } from './admin.types';

function ageFromDob(dob: string | null): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age;
}

export function toMemberItem(row: AdminMemberDirectoryRow): AdminMemberItem {
  const name = [row.first_name, row.last_name].filter(Boolean).join(' ').trim() || 'Member';
  return {
    id: row.id,
    name,
    gender: row.gender,
    age: ageFromDob(row.date_of_birth),
    location: [row.city, row.country].filter(Boolean).join(', ') || null,
    tier: row.plan_name ?? 'FREE',
    verificationLevel: row.verification_status ?? 'NOT_STARTED',
    status: row.account_status as MemberAccountStatus,
    createdAt: row.created_at,
    email: row.email,
    phone: row.phone,
    occupation: row.profession,
    education: row.education_level,
    isVerified: row.verification_status === 'APPROVED',
  };
}

export function toTransactionItem(row: TransactionRow, userName: string, planName: string | null): AdminTransactionItem {
  return {
    id: row.id,
    userId: row.user_id,
    userName,
    planName,
    amount: row.amount,
    currency: row.currency,
    gateway: row.payment_gateway,
    gatewayTransactionId: row.gateway_transaction_id,
    status: row.status,
    createdAt: row.created_at,
    description: row.description,
  };
}

export function toProfileApprovalItem(row: ProfileApprovalQueueRow, userName: string): AdminProfileApprovalItem {
  return {
    userId: row.user_id,
    userName,
    gender: row.gender,
    completionScore: row.profile_completion_score,
    approvalStatus: row.approval_status as ProfileApprovalStatus,
    createdAt: row.created_at,
  };
}

export function toAuditLogItem(row: AuditLogRow): AdminAuditLogItem {
  return {
    id: row.id,
    adminId: row.admin_id,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    oldValue: row.old_value,
    newValue: row.new_value,
    timestamp: row.created_at,
    ipAddress: row.ip_address,
  };
}
