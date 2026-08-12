import { useVerificationStore } from '@/stores/verification.store';
import { VerificationDocument, RejectionReasonCode } from '@/services/verification/verificationAdapter.interface';

export interface IVerificationRepository {
  getPendingQueue(): Promise<VerificationDocument[]>;
  getReviewedHistory(): Promise<VerificationDocument[]>;
  approveDocument(id: string, reviewer: string): Promise<void>;
  rejectDocument(id: string, reasonCode: RejectionReasonCode, note: string, reviewer: string): Promise<void>;
}

export class VerificationRepository implements IVerificationRepository {
  public async getPendingQueue(): Promise<VerificationDocument[]> {
    return useVerificationStore.getState().pendingQueue;
  }

  public async getReviewedHistory(): Promise<VerificationDocument[]> {
    return useVerificationStore.getState().reviewedHistory;
  }

  public async approveDocument(id: string, reviewer: string): Promise<void> {
    useVerificationStore.getState().approveDocument(id, reviewer);
  }

  public async rejectDocument(id: string, reasonCode: RejectionReasonCode, note: string, reviewer: string): Promise<void> {
    useVerificationStore.getState().rejectDocument(id, reasonCode, note, reviewer);
  }
}

export const verificationRepository = new VerificationRepository();
