import { IVerificationAdapter, VerificationDocument, VerificationLevel, VerificationStatus } from './verificationAdapter.interface';
import { useVerificationStore } from '@/stores/verification.store';

export class MockVerificationAdapter implements IVerificationAdapter {
  public async submitLevel1PhoneEmail(userId: string, email: string, phone: string): Promise<boolean> {
    return Boolean(email && phone);
  }

  public async submitLevel2PhotoSelfie(userId: string, photoUrl: string, selfieUrl: string): Promise<{ success: boolean; livenessVerified: boolean }> {
    return { success: true, livenessVerified: true };
  }

  public async submitLevel3GovernmentId(
    userId: string,
    documentTypeCode: string,
    documentNumber: string,
    frontUrl: string,
    backUrl?: string,
    selfieUrl?: string,
    userName?: string
  ): Promise<VerificationDocument> {
    const store = useVerificationStore.getState();
    const doc = store.submitUserVerification({
      userId,
      userName: userName || 'Ayesha Rahman',
      documentTypeCode,
      documentNumber,
      frontImageUrl: frontUrl,
      backImageUrl: backUrl,
      selfieUrl: selfieUrl || frontUrl,
    });
    return doc;
  }

  public async checkStatus(userId: string): Promise<{ 
    level: VerificationLevel; 
    badges: string[]; 
    documents: VerificationDocument[];
    currentStatus: VerificationStatus;
  }> {
    const store = useVerificationStore.getState();
    const doc = store.getUserVerification(userId);
    const currentStatus: VerificationStatus = doc ? doc.status : 'NOT_STARTED';
    
    const badges: string[] = ['✓ Email Verified', '✓ Phone Verified'];
    if (currentStatus === 'APPROVED' || currentStatus === 'VERIFIED') {
      badges.push('✓ Photo Verified', '✓ Identity Verified');
    }

    return {
      level: (currentStatus === 'APPROVED' || currentStatus === 'VERIFIED') ? 3 : 1,
      badges,
      documents: doc ? [doc] : [],
      currentStatus,
    };
  }
}

export const mockVerificationAdapter = new MockVerificationAdapter();
