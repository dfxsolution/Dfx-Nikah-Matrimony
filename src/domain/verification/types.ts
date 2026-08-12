export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface VerificationDocumentDTO {
  id: string;
  userId: string;
  userName: string;
  documentType: 'PASSPORT' | 'DRIVING_LICENSE' | 'NATIONAL_ID';
  frontImageUrl: string;
  backImageUrl?: string;
  selfieUrl: string;
  submittedAt: string;
  status: VerificationStatus;
  rejectionReason?: string;
}
