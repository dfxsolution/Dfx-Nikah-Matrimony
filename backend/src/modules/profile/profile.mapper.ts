import { UserProfileRow } from '../../repositories/profile.repository';
import { PhotoResponse, ProfileResponse, ProfileSection } from './profile.types';

/** camelCase (API/frontend) -> snake_case (DB column). Single source of truth for both directions. */
export const FIELD_MAP: Record<string, string> = {
  gender: 'gender',
  dateOfBirth: 'date_of_birth',
  maritalStatus: 'marital_status',
  hasChildren: 'has_children',
  childrenCount: 'number_of_children',
  sect: 'sect',
  prayerFrequency: 'prayer_frequency',
  religiousPractice: 'religious_practice',
  revert: 'revert',
  height: 'height_cm',
  weight: 'weight_kg',
  complexion: 'complexion',
  languages: 'languages',
  educationLevel: 'education_level',
  profession: 'profession',
  incomeBand: 'income_band',
  familyType: 'family_type',
  fatherOccupation: 'father_occupation',
  motherOccupation: 'mother_occupation',
  siblingsCount: 'siblings_count',
  diet: 'diet',
  smoking: 'smoking',
  relocation: 'relocation_willing',
  aboutMe: 'about_me',
  partnerPreferences: 'partner_preferences',
  profileVisibility: 'profile_visibility',
  photoVisibility: 'photo_visibility',
  showOnlineStatus: 'show_online_status',
};

/** Field keys per section, for completion-score weighting and section->row mapping. */
export const SECTION_FIELDS: Record<ProfileSection, string[]> = {
  basic: ['gender', 'dateOfBirth', 'maritalStatus', 'hasChildren', 'childrenCount'],
  islamic: ['sect', 'prayerFrequency', 'religiousPractice', 'revert'],
  personal: ['height', 'weight', 'complexion', 'languages'],
  professional: ['educationLevel', 'profession', 'incomeBand'],
  family: ['familyType', 'fatherOccupation', 'motherOccupation', 'siblingsCount'],
  lifestyle: ['diet', 'smoking', 'relocation'],
  about: ['aboutMe', 'partnerPreferences'],
  privacy: ['profileVisibility', 'photoVisibility', 'showOnlineStatus'],
};

const ALL_TRACKABLE_FIELDS = Object.values(SECTION_FIELDS).flat();

/** Converts a section's camelCase request body into snake_case DB columns. */
export function toDbFields(section: ProfileSection, input: Record<string, unknown>): Record<string, unknown> {
  const allowedKeys = new Set(SECTION_FIELDS[section]);
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (allowedKeys.has(key) && FIELD_MAP[key]) {
      result[FIELD_MAP[key]] = value;
    }
  }
  return result;
}

function isPopulated(value: unknown): boolean {
  if (value === null || value === undefined || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  return true;
}

/** Mirrors the frontend's calculateProfileCompletion logic — same "populated / total trackable fields" formula. */
export function calculateCompletionScore(row: UserProfileRow): number {
  const dbKeys = ALL_TRACKABLE_FIELDS.map((camelKey) => FIELD_MAP[camelKey]);
  let completed = 0;
  for (const dbKey of dbKeys) {
    if (isPopulated((row as unknown as Record<string, unknown>)[dbKey])) {
      completed += 1;
    }
  }
  return Math.round((completed / dbKeys.length) * 100);
}

export function toProfileResponse(
  userId: string,
  email: string,
  row: UserProfileRow | null,
  photos: PhotoResponse[],
  isVerified: boolean,
  isPremium: boolean,
  lastActive: string | null,
): ProfileResponse {
  return {
    id: userId,
    email,
    gender: row?.gender ?? null,
    dateOfBirth: row?.date_of_birth ?? null,
    maritalStatus: row?.marital_status ?? null,
    hasChildren: row?.has_children ?? null,
    childrenCount: row?.number_of_children ?? null,
    sect: row?.sect ?? null,
    prayerFrequency: row?.prayer_frequency ?? null,
    religiousPractice: row?.religious_practice ?? null,
    revert: row?.revert ?? null,
    height: row?.height_cm ?? null,
    weight: row?.weight_kg ?? null,
    complexion: row?.complexion ?? null,
    languages: row?.languages ?? [],
    educationLevel: row?.education_level ?? null,
    profession: row?.profession ?? null,
    incomeBand: row?.income_band ?? null,
    familyType: row?.family_type ?? null,
    fatherOccupation: row?.father_occupation ?? null,
    motherOccupation: row?.mother_occupation ?? null,
    siblingsCount: row?.siblings_count ?? null,
    diet: row?.diet ?? null,
    smoking: row?.smoking ?? null,
    relocation: row?.relocation_willing ?? null,
    aboutMe: row?.about_me ?? null,
    partnerPreferences: row?.partner_preferences ?? null,
    profileVisibility: row?.profile_visibility ?? null,
    photoVisibility: row?.photo_visibility ?? null,
    showOnlineStatus: row?.show_online_status ?? null,
    completionScore: row?.profile_completion_score ?? 0,
    photos,
    isVerified,
    // CHECKPOINT 4G: isPremium is now backend-derived from the Subscriptions
    // domain (subscriptions.status/expiry_date via getEntitlementForUsers),
    // replacing the hardcoded-false placeholder from Checkpoint 4B.
    isPremium,
    lastActive,
  };
}
