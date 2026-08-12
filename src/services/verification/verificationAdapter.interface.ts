export type VerificationLevel = 1 | 2 | 3 | 4;

export type VerificationStatus = 
  | 'UNVERIFIED' 
  | 'NOT_STARTED'
  | 'PENDING' 
  | 'UNDER_REVIEW' 
  | 'VERIFIED' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'RESUBMISSION_REQUIRED' 
  | 'EXPIRED';

export type RejectionReasonCode =
  | 'DOCUMENT_UNCLEAR'
  | 'DOCUMENT_EXPIRED'
  | 'DOCUMENT_NOT_SUPPORTED'
  | 'SELFIE_MISMATCH'
  | 'DOCUMENT_MISMATCH'
  | 'INVALID_DOCUMENT'
  | 'SUSPICIOUS_SUBMISSION'
  | 'OTHER';

export interface VerificationDocument {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  level: VerificationLevel;
  documentTypeCode: 'PASSPORT' | 'NATIONAL_ID' | 'DRIVERS_LICENSE' | 'OTHER' | string;
  documentNumber?: string;
  frontImageUrl?: string;
  backImageUrl?: string;
  selfieUrl?: string;
  livenessVerified?: boolean;
  status: VerificationStatus;
  rejectionReasonCode?: RejectionReasonCode;
  rejectionReason?: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface IVerificationAdapter {
  submitLevel1PhoneEmail(userId: string, email: string, phone: string): Promise<boolean>;
  submitLevel2PhotoSelfie(userId: string, photoUrl: string, selfieUrl: string): Promise<{ success: boolean; livenessVerified: boolean }>;
  submitLevel3GovernmentId(
    userId: string, 
    documentTypeCode: string, 
    documentNumber: string, 
    frontUrl: string, 
    backUrl?: string,
    selfieUrl?: string,
    userName?: string
  ): Promise<VerificationDocument>;
  checkStatus(userId: string): Promise<{ level: VerificationLevel; badges: string[]; documents: VerificationDocument[]; currentStatus: VerificationStatus }>;
}
