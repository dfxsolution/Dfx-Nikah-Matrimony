import { create } from 'zustand';
import { InterestLifecycleStatus } from '@/lib/permissions/permissionEngine';

interface InterestState {
  interestMap: Record<string, InterestLifecycleStatus>;

  sendInterest: (profileId: string) => void;
  acceptInterest: (profileId: string) => void;
  declineInterest: (profileId: string) => void;
  cancelInterest: (profileId: string) => void;
  blockProfile: (profileId: string) => void;
  unmatchProfile: (profileId: string) => void;
  getInterestStatus: (profileId: string) => InterestLifecycleStatus;
}

const initialMockInterests: Record<string, InterestLifecycleStatus> = {
  '1': 'ACCEPTED',      // Omar Tariq - Accepted
  '2': 'PENDING_SENT',  // Zayd Ibrahim - Pending Sent
  '3': 'ACCEPTED',      // Aisha Rahman - Accepted
  '4': 'PENDING_RECEIVED', // Fatima - Pending Received
  '5': 'NONE',          // Tariq - None
  '6': 'NONE',          // Bilal - None
};

export const useInterestStore = create<InterestState>((set, get) => ({
  interestMap: initialMockInterests,

  sendInterest: (profileId) =>
    set((state) => ({
      interestMap: { ...state.interestMap, [profileId]: 'PENDING_SENT' },
    })),

  acceptInterest: (profileId) =>
    set((state) => ({
      interestMap: { ...state.interestMap, [profileId]: 'ACCEPTED' },
    })),

  declineInterest: (profileId) =>
    set((state) => ({
      interestMap: { ...state.interestMap, [profileId]: 'DECLINED' },
    })),

  cancelInterest: (profileId) =>
    set((state) => ({
      interestMap: { ...state.interestMap, [profileId]: 'NONE' },
    })),

  blockProfile: (profileId) =>
    set((state) => ({
      interestMap: { ...state.interestMap, [profileId]: 'BLOCKED' },
    })),

  unmatchProfile: (profileId) =>
    set((state) => ({
      interestMap: { ...state.interestMap, [profileId]: 'UNMATCHED' },
    })),

  getInterestStatus: (profileId) => {
    return get().interestMap[profileId] || 'NONE';
  },
}));
