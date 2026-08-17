import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { getAuthToken } from '@/lib/api/getAuthToken';
import {
  verificationApi,
  DocumentTypeCode,
  AdminQueueQuery,
  ReviewInput,
} from '../api/verificationApi';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

export function useVerificationStatus() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['verificationStatus'],
    queryFn: () => verificationApi.getStatus(requireToken()),
    enabled: isAuthenticated,
  });
}

export interface SubmitVerificationVariables {
  documentTypeCode: DocumentTypeCode;
  documentNumber: string;
  front: File;
  back?: File;
  selfie: File;
}

export function useSubmitVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vars: SubmitVerificationVariables) =>
      verificationApi.submitVerification(
        requireToken(),
        { documentTypeCode: vars.documentTypeCode, documentNumber: vars.documentNumber },
        { front: vars.front, back: vars.back, selfie: vars.selfie },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verificationStatus'] });
    },
  });
}

// ---------------------------------------------------------------------------
// Admin (ADM.004 / ADM.005) — real JWT-derived admin authorization; the
// backend derives the acting admin from the token, never from anything sent
// here.
// ---------------------------------------------------------------------------

export function useAdminVerificationQueue(query: AdminQueueQuery = {}) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['adminVerificationQueue', query],
    queryFn: () => verificationApi.adminListQueue(requireToken(), query),
    enabled: isAuthenticated,
  });
}

export function useAdminReviewVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReviewInput }) => verificationApi.adminReview(requireToken(), id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminVerificationQueue'] });
    },
  });
}
