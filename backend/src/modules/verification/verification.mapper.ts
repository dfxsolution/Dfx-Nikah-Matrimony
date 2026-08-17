import { RejectionReasonCode } from './verification.types';

/**
 * Safe, user-facing messages. Per instruction 10/15: never expose internal
 * moderation detail (e.g. a real government ID number, or a raw internal
 * code) — this is the ONLY thing rejectionReason in VERIF.002 is built from.
 * "GOOD: Your identity verification is under review." / "BAD: Your
 * government ID number 123456789 was rejected." — this mapping is what
 * keeps every rejection message on the GOOD side of that line.
 */
const SAFE_REASON_MESSAGES: Record<RejectionReasonCode, string> = {
  DOCUMENT_UNCLEAR: 'The document image was unclear. Please resubmit a clearer photo.',
  DOCUMENT_EXPIRED: 'The submitted document has expired. Please submit a valid, unexpired document.',
  DOCUMENT_NOT_SUPPORTED: 'This document type is not currently supported.',
  DOCUMENT_MISMATCH: 'The document details did not match your profile information.',
  SELFIE_MISMATCH: 'Your selfie did not appear to match your document photo.',
  LIVENESS_FAILED: 'We could not confirm a live selfie. Please try again with a clear, live photo.',
  INVALID_DOCUMENT: 'The submitted document could not be validated.',
  OTHER: 'Your verification could not be completed. Please contact support for details.',
};

export function safeReasonMessage(code: string | null): string | null {
  if (!code) return null;
  return SAFE_REASON_MESSAGES[code as RejectionReasonCode] ?? 'Your verification could not be completed.';
}
