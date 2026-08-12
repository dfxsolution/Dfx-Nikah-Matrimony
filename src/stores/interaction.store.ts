import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface InteractionState {
  sentInterests: Record<string, boolean>;
  acceptedInterests: Record<string, boolean>;
  likedProfiles: Record<string, boolean>;
  savedProfiles: Record<string, boolean>;
  skippedProfiles: Record<string, boolean>;
  blockedProfiles: Record<string, boolean>;
  reportedProfiles: Record<string, boolean>;

  markInterestSent: (profileId: string) => void;
  withdrawInterest: (profileId: string) => void;
  acceptInterest: (profileId: string) => void;
  toggleLike: (profileId: string) => boolean;
  toggleSave: (profileId: string) => boolean;
  skipProfile: (profileId: string) => void;
  blockProfile: (profileId: string) => void;
  reportProfile: (profileId: string, reason?: string) => void;

  isInterestSent: (profileId: string) => boolean;
  isInterestAccepted: (profileId: string) => boolean;
  isLiked: (profileId: string) => boolean;
  isSaved: (profileId: string) => boolean;
  isSkipped: (profileId: string) => boolean;
  isBlocked: (profileId: string) => boolean;
  isReported: (profileId: string) => boolean;
}

export const useInteractionStore = create<InteractionState>()(
  persist(
    (set, get) => ({
      sentInterests: {},
      acceptedInterests: {
        'm_002': true, // Aisha Al-Hashimi default mutual match
        'rec-2': true,
        'match-2': true,
      },
      likedProfiles: {},
      savedProfiles: {},
      skippedProfiles: {},
      blockedProfiles: {},
      reportedProfiles: {},

      markInterestSent: (profileId: string) => {
        set((state) => ({
          sentInterests: { ...state.sentInterests, [profileId]: true },
        }));
      },

      withdrawInterest: (profileId: string) => {
        set((state) => {
          const nextSent = { ...state.sentInterests };
          delete nextSent[profileId];
          const nextAccepted = { ...state.acceptedInterests };
          delete nextAccepted[profileId];
          return { sentInterests: nextSent, acceptedInterests: nextAccepted };
        });
      },

      acceptInterest: (profileId: string) => {
        set((state) => ({
          sentInterests: { ...state.sentInterests, [profileId]: true },
          acceptedInterests: { ...state.acceptedInterests, [profileId]: true },
        }));
      },

      toggleLike: (profileId: string) => {
        const current = !!get().likedProfiles[profileId];
        const next = !current;
        set((state) => ({
          likedProfiles: { ...state.likedProfiles, [profileId]: next },
        }));
        return next;
      },

      toggleSave: (profileId: string) => {
        const current = !!get().savedProfiles[profileId];
        const next = !current;
        set((state) => ({
          savedProfiles: { ...state.savedProfiles, [profileId]: next },
        }));
        return next;
      },

      skipProfile: (profileId: string) => {
        set((state) => ({
          skippedProfiles: { ...state.skippedProfiles, [profileId]: true },
        }));
      },

      blockProfile: (profileId: string) => {
        set((state) => ({
          blockedProfiles: { ...state.blockedProfiles, [profileId]: true },
        }));
      },

      reportProfile: (profileId: string) => {
        set((state) => ({
          reportedProfiles: { ...state.reportedProfiles, [profileId]: true },
        }));
      },

      isInterestSent: (profileId: string) => !!get().sentInterests[profileId],
      isInterestAccepted: (profileId: string) => !!get().acceptedInterests[profileId],
      isLiked: (profileId: string) => !!get().likedProfiles[profileId],
      isSaved: (profileId: string) => !!get().savedProfiles[profileId],
      isSkipped: (profileId: string) => !!get().skippedProfiles[profileId],
      isBlocked: (profileId: string) => !!get().blockedProfiles[profileId],
      isReported: (profileId: string) => !!get().reportedProfiles[profileId],
    }),
    {
      name: 'dfx-storefront-interactions',
    }
  )
);
