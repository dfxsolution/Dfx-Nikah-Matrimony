import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { VerificationDocument, RejectionReasonCode, VerificationStatus } from '@/services/verification/verificationAdapter.interface';

interface VerificationState {
  pendingQueue: VerificationDocument[];
  reviewedHistory: VerificationDocument[];
  userVerifications: Record<string, VerificationDocument>; // userId -> VerificationDocument

  // Actions
  submitUserVerification: (doc: Omit<VerificationDocument, 'id' | 'submittedAt' | 'status' | 'level'>) => VerificationDocument;
  approveDocument: (id: string, reviewer: string) => void;
  requestResubmission: (id: string, reasonCode: RejectionReasonCode, note: string, reviewer: string) => void;
  rejectDocument: (id: string, reasonCode: RejectionReasonCode, note: string, reviewer: string) => void;
  getUserVerification: (userId: string) => VerificationDocument | undefined;
}

export const useVerificationStore = create<VerificationState>()(
  persist(
    (set, get) => ({
      pendingQueue: [
        {
          id: 'vdoc-mock-1',
          userId: 'usr-102',
          userName: 'Sarah Tariq',
          userEmail: 'sarah.tariq@example.com',
          level: 3,
          documentTypeCode: 'PASSPORT',
          documentNumber: 'A82910492',
          frontImageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
          selfieUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
          livenessVerified: true,
          status: 'UNDER_REVIEW',
          submittedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        },
        {
          id: 'vdoc-mock-2',
          userId: 'usr-105',
          userName: 'Zayd Ibrahim',
          userEmail: 'zayd.ibrahim@example.com',
          level: 3,
          documentTypeCode: 'NATIONAL_ID',
          documentNumber: '784-1990-1234567-1',
          frontImageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
          selfieUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
          livenessVerified: true,
          status: 'UNDER_REVIEW',
          submittedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        },
      ],
      reviewedHistory: [],
      userVerifications: {},

      submitUserVerification: (data) => {
        const id = `vdoc-${Date.now()}`;
        const newDoc: VerificationDocument = {
          ...data,
          id,
          level: 3,
          status: 'UNDER_REVIEW',
          submittedAt: new Date().toISOString(),
          livenessVerified: true,
        };

        set((state) => ({
          pendingQueue: [newDoc, ...state.pendingQueue.filter(d => d.userId !== data.userId)],
          userVerifications: {
            ...state.userVerifications,
            [data.userId]: newDoc,
          },
        }));

        return newDoc;
      },

      approveDocument: (id, reviewer) =>
        set((state) => {
          const target = state.pendingQueue.find((d) => d.id === id);
          if (!target) return state;
          const updated: VerificationDocument = {
            ...target,
            status: 'APPROVED',
            reviewedAt: new Date().toISOString(),
            reviewedBy: reviewer,
          };
          return {
            pendingQueue: state.pendingQueue.filter((d) => d.id !== id),
            reviewedHistory: [updated, ...state.reviewedHistory],
            userVerifications: {
              ...state.userVerifications,
              [target.userId]: updated,
            },
          };
        }),

      requestResubmission: (id, reasonCode, note, reviewer) =>
        set((state) => {
          const target = state.pendingQueue.find((d) => d.id === id);
          if (!target) return state;
          const updated: VerificationDocument = {
            ...target,
            status: 'RESUBMISSION_REQUIRED',
            rejectionReasonCode: reasonCode,
            rejectionReason: note,
            reviewedAt: new Date().toISOString(),
            reviewedBy: reviewer,
          };
          return {
            pendingQueue: state.pendingQueue.filter((d) => d.id !== id),
            reviewedHistory: [updated, ...state.reviewedHistory],
            userVerifications: {
              ...state.userVerifications,
              [target.userId]: updated,
            },
          };
        }),

      rejectDocument: (id, reasonCode, note, reviewer) =>
        set((state) => {
          const target = state.pendingQueue.find((d) => d.id === id);
          if (!target) return state;
          const updated: VerificationDocument = {
            ...target,
            status: 'REJECTED',
            rejectionReasonCode: reasonCode,
            rejectionReason: note,
            reviewedAt: new Date().toISOString(),
            reviewedBy: reviewer,
          };
          return {
            pendingQueue: state.pendingQueue.filter((d) => d.id !== id),
            reviewedHistory: [updated, ...state.reviewedHistory],
            userVerifications: {
              ...state.userVerifications,
              [target.userId]: updated,
            },
          };
        }),

      getUserVerification: (userId) => {
        const state = get();
        // Check pending queue first, then store
        const pending = state.pendingQueue.find(d => d.userId === userId);
        if (pending) return pending;
        return state.userVerifications[userId] || state.reviewedHistory.find(d => d.userId === userId);
      },
    }),
    {
      name: 'dfx-verification-queue-storage',
    }
  )
);
