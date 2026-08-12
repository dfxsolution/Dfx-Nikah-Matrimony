import { VerificationDocumentDTO } from '@/domain/verification/types';

export const verificationApi = {
  async fetchPendingVerificationQueue(): Promise<VerificationDocumentDTO[]> {
    // API endpoint placeholder: GET /api/v1/admin/verification/pending
    return [
      {
        id: 'vd-101',
        userId: 'usr-892',
        userName: 'Tariq Mahmood',
        documentType: 'PASSPORT',
        frontImageUrl: '/mock/passport.jpg',
        selfieUrl: '/mock/selfie.jpg',
        submittedAt: '2026-08-08T10:00:00Z',
        status: 'PENDING',
      },
    ];
  },

  async reviewVerification(id: string, action: 'APPROVE' | 'REJECT', reason?: string): Promise<{ success: boolean }> {
    // API endpoint placeholder: POST /api/v1/admin/verification/:id/review
    return { success: true };
  }
};
