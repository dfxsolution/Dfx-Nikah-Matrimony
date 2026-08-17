import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { getAuthToken } from '@/lib/api/getAuthToken';
import {
  adminApi,
  AdminMemberListQuery,
  AdminTransactionsQuery,
  AdminAuditLogQuery,
  MemberAccountStatus,
  ReviewProfileInput,
} from '../api/adminApi';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

export function useAdminMembers(query: AdminMemberListQuery = {}) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['adminMembers', query],
    queryFn: () => adminApi.listMembers(requireToken(), query),
    enabled: isAuthenticated,
  });
}

export function useAdminMemberDetail(id: string | null) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['adminMemberDetail', id],
    queryFn: () => adminApi.getMemberDetail(requireToken(), id as string),
    enabled: isAuthenticated && !!id,
  });
}

export function useUpdateMemberStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: MemberAccountStatus; reason?: string }) =>
      adminApi.updateMemberStatus(requireToken(), id, { status, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminMembers'] });
      queryClient.invalidateQueries({ queryKey: ['adminMemberDetail'] });
    },
  });
}

export function useAdminTransactions(query: AdminTransactionsQuery = {}) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['adminTransactions', query],
    queryFn: () => adminApi.listTransactions(requireToken(), query),
    enabled: isAuthenticated,
  });
}

export function useAdminAuditLogs(query: AdminAuditLogQuery = {}) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['adminAuditLogs', query],
    queryFn: () => adminApi.listAuditLogs(requireToken(), query),
    enabled: isAuthenticated,
  });
}

/** Stage 14 — real Admin/Super Admin profile-approval integration (was entirely unwired). */
export function useAdminPendingProfileApprovals(query: { page?: number; pageSize?: number } = {}) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['adminPendingProfileApprovals', query],
    queryFn: () => adminApi.listPendingProfileApprovals(requireToken(), query),
    enabled: isAuthenticated,
  });
}

export function useReviewProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, input }: { userId: string; input: ReviewProfileInput }) =>
      adminApi.reviewProfile(requireToken(), userId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminPendingProfileApprovals'] });
    },
  });
}
