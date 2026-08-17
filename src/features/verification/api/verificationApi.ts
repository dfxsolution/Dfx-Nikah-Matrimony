/**
 * Real backend-backed Verification API client (Stage 8).
 *
 * Calls the frozen Express `/verification/*` and `/admin/verification/*`
 * contract exactly as documented in backend/src/modules/verification/*. No
 * endpoint invented, no liveness capability claimed. The backend has no
 * configured liveness provider today — selfies are recorded as submitted
 * only; this client never fabricates a "liveness passed" result.
 */

import { apiRequest, apiRequestForm } from '@/lib/api/httpClient';

/** Exact enum from the DB CHECK constraint (migration 20260812000600). */
export type VerificationStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'RESUBMIT';

export type DocumentTypeCode = 'PASSPORT' | 'NATIONAL_ID' | 'DRIVING_LICENSE';

export type RejectionReasonCode =
  | 'DOCUMENT_UNCLEAR'
  | 'DOCUMENT_EXPIRED'
  | 'DOCUMENT_NOT_SUPPORTED'
  | 'DOCUMENT_MISMATCH'
  | 'SELFIE_MISMATCH'
  | 'LIVENESS_FAILED'
  | 'INVALID_DOCUMENT'
  | 'OTHER';

export type ReviewAction = 'APPROVE' | 'REJECT' | 'REQUEST_RESUBMIT';

export interface SubmitVerificationResponse {
  id: string;
  userId: string;
  level: number;
  status: VerificationStatus;
  submittedAt: string;
}

/** documentNumber and raw image URLs are deliberately never returned here. */
export interface VerificationStatusResponse {
  level: number;
  status: VerificationStatus | 'NOT_STARTED';
  documents: Array<{
    id: string;
    documentTypeCode: DocumentTypeCode;
    status: VerificationStatus;
    submittedAt: string;
    reviewedAt: string | null;
  }>;
  /** Safe, mapped, user-facing message — NEVER the raw reasonCode (instruction 13). */
  rejectionReason: string | null;
  adminNote: string | null;
}

export interface AdminVerificationQueueItem {
  id: string;
  userId: string;
  userName: string;
  documentType: DocumentTypeCode;
  /** Short-lived (5min) signed URL — do not cache/persist. */
  frontImageUrl: string;
  /** Short-lived (5min) signed URL — do not cache/persist. */
  selfieUrl: string;
  submittedAt: string;
  status: VerificationStatus;
}

export interface AdminQueueQuery {
  documentType?: DocumentTypeCode;
  page?: number;
  pageSize?: number;
}

export interface ReviewInput {
  action: ReviewAction;
  reasonCode?: RejectionReasonCode;
  adminNote?: string;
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

export const verificationApi = {
  submitVerification: (
    token: string,
    fields: { documentTypeCode: DocumentTypeCode; documentNumber: string },
    files: { front: File; back?: File; selfie: File },
  ) => {
    const formData = new FormData();
    formData.append('documentTypeCode', fields.documentTypeCode);
    formData.append('documentNumber', fields.documentNumber);
    formData.append('frontImage', files.front);
    if (files.back) formData.append('backImage', files.back);
    formData.append('selfieImage', files.selfie);
    return apiRequestForm<SubmitVerificationResponse>('/verification/submit', formData, { token });
  },

  getStatus: (token: string) => apiRequest<VerificationStatusResponse>('/verification/status', { method: 'GET', token }),

  adminListQueue: (token: string, query: AdminQueueQuery = {}) =>
    apiRequest<AdminVerificationQueueItem[]>(`/admin/verification/pending${toQueryString(query)}`, { method: 'GET', token }),

  adminReview: (token: string, id: string, input: ReviewInput) =>
    apiRequest<{ success: boolean }>(`/admin/verification/${id}/review`, {
      method: 'POST',
      token,
      body: JSON.stringify(input),
    }),
};
