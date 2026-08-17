export const PROFILE_SECTIONS = [
  'basic',
  'islamic',
  'personal',
  'professional',
  'family',
  'lifestyle',
  'about',
  'privacy',
] as const;

export type ProfileSection = (typeof PROFILE_SECTIONS)[number];

/** camelCase API shape — matches the frontend's FullProfileFormValues field names exactly. */
export interface ProfileResponse {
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
  // Stage 5B correction: was string[] (bare signed URLs) — widened to the
  // full PhotoResponse so the frontend can identify a photo for delete/
  // set-primary, which both require an id. Additive response-shape change
  // only; see docs/BACKEND-CONTRACT-FREEZE.md's post-freeze corrections note.
  photos: PhotoResponse[];
  isVerified: boolean;
  isPremium: boolean;
  lastActive: string | null;
}

export interface PhotoResponse {
  id: string;
  url: string;
  thumbnailUrl: string;
  isPrimary: boolean;
}
