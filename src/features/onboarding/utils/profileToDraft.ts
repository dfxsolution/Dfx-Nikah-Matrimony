import { FullProfileFormValues } from '@/features/profile-forms/schemas';
import { MyProfileData } from '@/features/profile/api/profileService';

/**
 * Strips the backend `ProfileResponse`'s non-form fields (id/email/
 * completionScore/photos/isVerified/isPremium/lastActive) and any
 * null/undefined values, leaving only the form fields the profile actually
 * has real backend-saved values for. Used to pre-fill the onboarding
 * wizard's draft from the backend-authoritative profile on mount, so a
 * returning user (any device/session) resumes from what was really saved,
 * not from a locally re-derived guess.
 */
const NON_FORM_FIELDS = new Set([
  'id', 'email', 'completionScore', 'photos', 'isVerified', 'isPremium', 'lastActive',
]);

export function extractDraftFromProfile(profile: MyProfileData): Partial<FullProfileFormValues> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(profile)) {
    if (NON_FORM_FIELDS.has(key)) continue;
    if (value !== null && value !== undefined) {
      result[key] = value;
    }
  }
  return result as Partial<FullProfileFormValues>;
}

/**
 * The backend has no separate "onboarding completed" flag — the closest
 * real signal is whether the wizard's own final section (privacy, the last
 * required step) has ever been saved. `profileVisibility` only gets a
 * non-null value via a successful `PATCH /profile/privacy` call, so its
 * presence is a direct, non-duplicated check against real backend data
 * (not a re-implementation of the completion-score algorithm).
 */
export function hasCompletedOnboardingBackend(profile: MyProfileData): boolean {
  return profile.profileVisibility != null;
}
