/**
 * Real backend-backed Profile API client (Stage 5).
 *
 * Calls the frozen Express `/profile/*` contract exactly as documented in
 * docs/BACKEND-CONTRACT-FREEZE.md (PROFILE.001–006). No endpoint invented,
 * no backend behavior assumed beyond what's frozen. Every function requires
 * the caller's real, backend-verified session token — the user id is never
 * sent by the frontend; the backend derives it from the JWT.
 */

import { apiRequest, apiRequestForm } from '@/lib/api/httpClient';

export type ProfileSection =
  | 'basic'
  | 'islamic'
  | 'personal'
  | 'professional'
  | 'family'
  | 'lifestyle'
  | 'about'
  | 'privacy';

/** Mirrors backend ProfileResponse (backend/src/modules/profile/profile.types.ts) exactly. */
export interface BackendProfileResponse {
  id: string;
  email: string;
  gender?: string | null;
  dateOfBirth?: string | null;
  maritalStatus?: string | null;
  hasChildren?: boolean | null;
  childrenCount?: number | null;
  sect?: string | null;
  prayerFrequency?: string | null;
  religiousPractice?: string | null;
  revert?: boolean | null;
  height?: number | null;
  weight?: number | null;
  complexion?: string | null;
  languages?: string[];
  educationLevel?: string | null;
  profession?: string | null;
  incomeBand?: string | null;
  familyType?: string | null;
  fatherOccupation?: string | null;
  motherOccupation?: string | null;
  siblingsCount?: number | null;
  diet?: string | null;
  smoking?: boolean | null;
  relocation?: boolean | null;
  aboutMe?: string | null;
  partnerPreferences?: string | null;
  profileVisibility?: string | null;
  photoVisibility?: string | null;
  showOnlineStatus?: boolean | null;
  completionScore: number;
  /** Bare signed-URL strings today — see docs/STAGE-5-PROFILE-INTEGRATION.md §13 for the photoId contract gap this causes. */
  photos: string[];
  isVerified: boolean;
  isPremium: boolean;
  lastActive: string | null;
}

export interface UpdateSectionResult {
  success: boolean;
  completionScore: number;
}

export interface UploadPhotoResult {
  url: string;
  thumbnailUrl: string;
}

export const profileApi = {
  getMyProfile: (token: string) => apiRequest<BackendProfileResponse>('/profile/me', { method: 'GET', token }),

  getPublicProfile: (token: string, id: string) =>
    apiRequest<BackendProfileResponse>(`/profile/${id}`, { method: 'GET', token }),

  updateSection: (token: string, section: ProfileSection, data: Record<string, unknown>) =>
    apiRequest<UpdateSectionResult>(`/profile/${section}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(data),
    }),

  uploadPhoto: (token: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequestForm<UploadPhotoResult>('/profile/photos/upload', formData, { token });
  },

  // NOT wired to any UI action — see docs/STAGE-5-PROFILE-INTEGRATION.md §13
  // (BACKEND CONTRACT GAP: no response ever returns a photo id, so this can
  // never actually be called with a real photoId today). Implemented so the
  // wiring is ready the moment the gap is resolved, per your instruction not
  // to leave things half-built silently.
  deletePhoto: (token: string, photoId: string) =>
    apiRequest<{ success: boolean }>(`/profile/photos/${photoId}`, { method: 'DELETE', token }),

  setPrimaryPhoto: (token: string, photoId: string) =>
    apiRequest<{ success: boolean }>(`/profile/photos/${photoId}/primary`, { method: 'POST', token }),
};
