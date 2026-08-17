import { FullProfileFormValues } from '@/features/profile-forms/schemas';
import { profileApi, BackendProfileResponse, ProfileSection } from './profileApi';
import { getAuthToken } from '@/lib/api/getAuthToken';

export interface MyProfileData extends FullProfileFormValues {
  id: string;
  email: string;
  completionScore: number;
  photos: string[];
  isVerified: boolean;
  isPremium: boolean;
  lastActive: string | null;
}

/** Backend response is already camelCase and field-for-field identical to FullProfileFormValues (see profileApi.ts) — this is a pass-through, not a transformation. */
function toMyProfileData(res: BackendProfileResponse): MyProfileData {
  return res as unknown as MyProfileData;
}

function requireToken(): string {
  const token = getAuthToken();
  if (!token) {
    throw new Error('Not authenticated');
  }
  return token;
}

/**
 * Real backend-backed Profile service (Stage 5).
 *
 * `getPublicProfile` (PROFILE.002, `GET /profile/:id`) was removed from
 * here in Stage 6 — its only consumer (app/(app)/profile/[id]/page.tsx) is
 * a match-browsing screen that needs Matching-domain fields
 * (compatibilityScore, mutualInterests, isOnline), which now comes for real
 * from `GET /matches/:id` via useMatchDetail() instead. The real
 * `GET /profile/:id` call still exists at profileApi.getPublicProfile —
 * just not wired to any UI today.
 */
export const profileService = {
  async getMyProfile(): Promise<MyProfileData> {
    const res = await profileApi.getMyProfile(requireToken());
    return toMyProfileData(res);
  },

  async updateSection(
    section: ProfileSection,
    data: Partial<FullProfileFormValues>
  ): Promise<{ completionScore: number }> {
    const result = await profileApi.updateSection(requireToken(), section, data as Record<string, unknown>);
    return { completionScore: result.completionScore };
  },

  async uploadPhoto(file: File): Promise<{ url: string }> {
    const result = await profileApi.uploadPhoto(requireToken(), file);
    return { url: result.url };
  },

  // Not wired to any UI action — see docs/STAGE-5-PROFILE-INTEGRATION.md §13
  // (BACKEND CONTRACT GAP: no photo id is ever exposed to the frontend by
  // GET /profile/me or POST /profile/photos/upload, so there is no real
  // photoId to call these with). Kept as real, correct implementations
  // against the frozen paths so no further backend-shaped guesswork is
  // needed once the gap is resolved — just not reachable from any button.
  async deletePhoto(photoId: string): Promise<boolean> {
    await profileApi.deletePhoto(requireToken(), photoId);
    return true;
  },

  async setPrimaryPhoto(photoId: string): Promise<boolean> {
    await profileApi.setPrimaryPhoto(requireToken(), photoId);
    return true;
  },
};
