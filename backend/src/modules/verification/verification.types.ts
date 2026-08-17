/** Exact enum from the DB CHECK constraint (migration 20260812000600). */
export type VerificationStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'RESUBMIT';

export type DocumentTypeCode = 'PASSPORT' | 'NATIONAL_ID' | 'DRIVING_LICENSE';

/**
 * Reason codes accepted from an admin review action. The DB column
 * (rejection_reason_code) is free VARCHAR(100) with no CHECK constraint, so
 * this list is an application-level contract, not a DB one — but it is
 * still a closed, deliberate set (not free text), matching the checkpoint's
 * "structured reason" requirement and docs/API-REQUIREMENTS.md's example list.
 */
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

/** VERIF.001 response. */
export interface SubmitVerificationResponse {
  id: string;
  userId: string;
  level: number;
  status: VerificationStatus;
  submittedAt: string;
}

/**
 * VERIF.002 response. documentNumber and raw image URLs are deliberately
 * excluded — the owner already has their own files; there is no reason to
 * keep re-serving a government ID number over an API response.
 */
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
  rejectionReason: string | null; // safe, mapped, user-facing message — never the raw reasonCode
  adminNote: string | null;
}

/** ADM.004 response item. */
export interface AdminVerificationQueueItem {
  id: string;
  userId: string;
  userName: string;
  documentType: DocumentTypeCode;
  frontImageUrl: string;
  selfieUrl: string;
  submittedAt: string;
  status: VerificationStatus;
}
