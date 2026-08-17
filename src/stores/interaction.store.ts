import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * UI-only interaction state (like/save/skip/block/report) — none of these
 * have a backend endpoint in the frozen Matching/Interests contract, so they
 * stay local-only, out of scope for Stage 6. Interest send/accept/reject/
 * withdraw/shortlist state was REMOVED from this store in Stage 6 — that is
 * now real server state, sourced from GET /relationships/:userId via
 * src/features/interests/hooks/useRelationship.ts, never local/mocked.
 */
interface InteractionState {
  likedProfiles: Record<string, boolean>;
  savedProfiles: Record<string, boolean>;
  skippedProfiles: Record<string, boolean>;
  blockedProfiles: Record<string, boolean>;
  reportedProfiles: Record<string, boolean>;

  toggleLike: (profileId: string) => boolean;
  toggleSave: (profileId: string) => boolean;
  skipProfile: (profileId: string) => void;
  blockProfile: (profileId: string) => void;
  reportProfile: (profileId: string, reason?: string) => void;

  isLiked: (profileId: string) => boolean;
  isSaved: (profileId: string) => boolean;
  isSkipped: (profileId: string) => boolean;
  isBlocked: (profileId: string) => boolean;
  isReported: (profileId: string) => boolean;
}

export const useInteractionStore = create<InteractionState>()(
  persist(
    (set, get) => ({
      likedProfiles: {},
      savedProfiles: {},
      skippedProfiles: {},
      blockedProfiles: {},
      reportedProfiles: {},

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
