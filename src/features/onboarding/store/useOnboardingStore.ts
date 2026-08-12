import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { FullProfileFormValues } from '@/features/profile-forms/schemas';

// ─────────────────────────────────────────────────────────────────────────────
// STATUS TYPES — three separate, independent concepts
// ─────────────────────────────────────────────────────────────────────────────

export type OnboardingStatus = 
  | 'NOT_STARTED'   // User just registered, has not entered onboarding yet
  | 'IN_PROGRESS'   // User has started onboarding but not finished
  | 'COMPLETED';    // User has submitted all required onboarding steps

export type ProfileCompletionStatus =
  | 'INCOMPLETE'    // Required profile fields not yet filled
  | 'COMPLETE';     // All required profile fields submitted

// NOTE: Identity verification status is intentionally managed by a separate
// useVerificationStore. Do NOT conflate profile completion with identity
// verification status. They are independent states.
//
// Example of a valid combined state:
//   profileCompletionStatus: 'COMPLETE'
//   identityVerificationStatus: 'UNDER_REVIEW'  ← from useVerificationStore
//
// ─────────────────────────────────────────────────────────────────────────────
// ⚠️  IMPORTANT — FRONTEND-ONLY MOCK IMPLEMENTATION
//
//  The `onboardingStatus` and `profileCompletionStatus` flags stored here are
//  TEMPORARY scaffolding for the frontend-only development phase.
//
//  In production, these values MUST come from the backend profile/onboarding API.
//  The localStorage persistence is isolated here intentionally so it can be
//  replaced with a single API call when the backend is ready.
//
//  Do NOT build permanent business logic that relies on localStorage flags.
//  The UI renders correctly with mock data; the integration point is the
//  service/adapter layer (see: onboardingAdapter.interface.ts when created).
// ─────────────────────────────────────────────────────────────────────────────

interface OnboardingState {
  // --- Status flags (FRONTEND-ONLY MOCK — replace with backend API on integration) ---
  onboardingStatus: OnboardingStatus;
  profileCompletionStatus: ProfileCompletionStatus;
  
  // --- Step navigation ---
  currentStepIndex: number;
  
  // --- Draft profile data (persisted locally during wizard navigation) ---
  draftData: Partial<FullProfileFormValues>;

  // --- Actions ---
  startOnboarding: () => void;
  markOnboardingComplete: () => void;
  
  setStep: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  
  updateDraft: (data: Partial<FullProfileFormValues>) => void;
  clearDraft: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      // ── Initial state ──
      // Default: COMPLETED so that existing/returning users are not forced through
      // onboarding again. Only newly registered users will have this set to
      // NOT_STARTED (via startOnboarding() called from useRegisterMutation).
      onboardingStatus: 'COMPLETED',
      profileCompletionStatus: 'INCOMPLETE',

      currentStepIndex: 0,
      draftData: {},

      // ── Called immediately after new user registration ──
      // Sets status to IN_PROGRESS so the dashboard route guard redirects them
      // to /onboarding. MUST be called before navigating to /onboarding.
      startOnboarding: () => set({
        onboardingStatus: 'IN_PROGRESS',
        profileCompletionStatus: 'INCOMPLETE',
        currentStepIndex: 0,
        draftData: {},
      }),

      // ── Called when user completes the final onboarding step ──
      // Does NOT clear the auth session or call logout().
      // Does NOT set identity verification status — that is managed separately
      // by useVerificationStore based on actual document submission.
      markOnboardingComplete: () => set({
        onboardingStatus: 'COMPLETED',
        profileCompletionStatus: 'COMPLETE',
      }),

      setStep: (index) => set({ currentStepIndex: index }),

      nextStep: () => set((state) => ({
        currentStepIndex: state.currentStepIndex + 1,
        // Transition to IN_PROGRESS once the user starts navigating steps
        onboardingStatus: state.onboardingStatus === 'NOT_STARTED'
          ? 'IN_PROGRESS'
          : state.onboardingStatus,
      })),

      prevStep: () => set((state) => ({
        currentStepIndex: Math.max(0, state.currentStepIndex - 1),
      })),

      updateDraft: (data) => set((state) => ({
        draftData: { ...state.draftData, ...data },
      })),

      // clearDraft only resets draft data — it does NOT reset onboardingStatus.
      // This prevents accidentally blocking the dashboard after a page refresh.
      clearDraft: () => set({ draftData: {}, currentStepIndex: 0 }),
    }),
    {
      name: 'dfx-onboarding-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        onboardingStatus: state.onboardingStatus,
        profileCompletionStatus: state.profileCompletionStatus,
        currentStepIndex: state.currentStepIndex,
        draftData: state.draftData,
      }),
    }
  )
);
