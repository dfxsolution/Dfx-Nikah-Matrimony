import { randomUUID } from 'crypto';
import { getUserClient } from '../../config/supabase';
import { AppError, NotFoundError, ValidationError } from '../../errors/AppError';
import * as profileRepo from '../../repositories/profile.repository';
import { getUserById } from '../../repositories/user.repository';
import { findStatusForUsers } from '../../repositories/verification.repository';
import { getEntitlementForUsers } from '../subscription/subscription.service';
import { calculateCompletionScore, toDbFields, toProfileResponse } from './profile.mapper';
import { PhotoResponse, ProfileResponse, ProfileSection } from './profile.types';

const PHOTO_BUCKET = 'profile-photos';
const SIGNED_URL_EXPIRY_SECONDS = 3600; // matches the 1h recommendation in the storage migration

async function buildPhotoResponse(client: ReturnType<typeof getUserClient>, photo: { id: string; storage_key: string | null; photo_url: string; is_primary: boolean }): Promise<PhotoResponse> {
  let url = photo.photo_url;
  if (photo.storage_key) {
    const { data, error } = await client.storage.from(PHOTO_BUCKET).createSignedUrl(photo.storage_key, SIGNED_URL_EXPIRY_SECONDS);
    if (!error && data) url = data.signedUrl;
  }
  return {
    id: photo.id,
    url,
    // No image-processing pipeline exists yet — thumbnailUrl intentionally
    // equals the full-size signed URL, same documented simplification as
    // uploadPhoto() below.
    thumbnailUrl: url,
    isPrimary: photo.is_primary,
  };
}

export async function getMyProfile(accessToken: string, userId: string): Promise<ProfileResponse> {
  const client = getUserClient(accessToken);

  const [user, profileRow, photoRows] = await Promise.all([
    getUserById(client, userId),
    profileRepo.findProfileByUserId(client, userId),
    profileRepo.listPhotos(client, userId),
  ]);

  if (!user) {
    throw new NotFoundError('User record not found');
  }

  const photos = await Promise.all(photoRows.map((p) => buildPhotoResponse(client, p)));

  // CHECKPOINT 4F: isVerified now means IDENTITY_VERIFIED
  // (verification_documents.status = 'APPROVED'), not email confirmation —
  // that was always a documented approximation (Checkpoints 4B/4C), replaced
  // now that the Verification domain exists. Email confirmation remains a
  // separate, real signal (CONTACT_VERIFIED) — it is simply no longer what
  // this field reports.
  const [verificationStatus, entitlementMap] = await Promise.all([
    findStatusForUsers(client, [userId]),
    getEntitlementForUsers(client, [userId]),
  ]);
  const isIdentityVerified = verificationStatus.get(userId) === 'APPROVED';
  // CHECKPOINT 4G: isPremium now comes from the Subscriptions domain
  // (subscriptions.status/expiry_date, server-computed), replacing the
  // hardcoded-false placeholder used since Checkpoint 4B.
  const isPremium = entitlementMap.get(userId) ?? false;

  return toProfileResponse(userId, user.email, profileRow, photos, isIdentityVerified, isPremium, null);
  // lastActive wired from users.last_login_at once that column is populated by a real login-tracking hook (Checkpoint 4A's login doesn't currently update it — flagged, not fixed here, out of Profile-module scope)
}

export async function getPublicProfile(accessToken: string, targetUserId: string): Promise<ProfileResponse> {
  const client = getUserClient(accessToken);

  // RLS ("Members view approved profiles" / "Users view own profile" /
  // "Admins view all profiles" — migration 20260812000200) is the ONLY
  // thing deciding whether this row comes back. If the target profile is
  // unapproved, hidden, or belongs to a relationship the caller can't see,
  // the query simply returns null — not an error — so a private profile
  // and a nonexistent id are indistinguishable to the caller (no existence leak).
  const profileRow = await profileRepo.findProfileByUserId(client, targetUserId);
  if (!profileRow) {
    throw new NotFoundError('Profile not found');
  }

  const user = await getUserById(client, targetUserId);
  const photoRows = await profileRepo.listPhotos(client, targetUserId);
  const photos = await Promise.all(photoRows.map((p) => buildPhotoResponse(client, p)));

  // Reading another user's verification STATUS relies on the narrow
  // "Members view verification status of visible profiles" policy
  // (migration 20260812002200) — only the `status` column is ever
  // projected for another user, never document_number/urls/admin_note.
  const [verificationStatus, entitlementMap] = await Promise.all([
    findStatusForUsers(client, [targetUserId]),
    getEntitlementForUsers(client, [targetUserId]),
  ]);
  const isIdentityVerified = verificationStatus.get(targetUserId) === 'APPROVED';
  const isPremium = entitlementMap.get(targetUserId) ?? false;

  return toProfileResponse(targetUserId, user?.email ?? '', profileRow, photos, isIdentityVerified, isPremium, null);
}

const REQUIRED_ON_CREATE = new Set(['gender', 'dateOfBirth']); // user_profiles.gender/date_of_birth are NOT NULL

export async function updateProfileSection(
  accessToken: string,
  userId: string,
  section: ProfileSection,
  input: Record<string, unknown>,
): Promise<{ completionScore: number }> {
  const client = getUserClient(accessToken);

  const existing = await profileRepo.findProfileByUserId(client, userId);
  const dbFields = toDbFields(section, input);

  let row;
  if (existing) {
    row = await profileRepo.updateProfile(client, userId, dbFields);
  } else {
    if (section !== 'basic') {
      throw new ValidationError('Please complete the basic profile section before other sections');
    }
    const hasRequired = [...REQUIRED_ON_CREATE].every((key) => input[key] !== undefined && input[key] !== null && input[key] !== '');
    if (!hasRequired) {
      throw new ValidationError('gender and dateOfBirth are required to create a profile');
    }
    // approval_status has no DB default (Stage 5B finding — see
    // docs/STAGE-5B-PROFILE-APPROVAL.md) — every newly created profile
    // starts PENDING, explicitly, rather than relying on a schema default
    // that doesn't exist.
    row = await profileRepo.insertProfile(client, userId, { ...dbFields, approval_status: 'PENDING' });
  }

  const completionScore = calculateCompletionScore(row);
  const updated = await profileRepo.updateProfile(client, userId, { profile_completion_score: completionScore });

  return { completionScore: updated.profile_completion_score };
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // matches the profile-photos bucket's file_size_limit

export async function uploadPhoto(
  accessToken: string,
  userId: string,
  file: { buffer: Buffer; mimetype: string; originalname: string },
): Promise<PhotoResponse> {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    throw new ValidationError('Only JPEG, PNG, or WebP images are allowed');
  }
  if (file.buffer.length > MAX_PHOTO_BYTES) {
    throw new ValidationError('Photo exceeds the 5MB size limit');
  }

  const client = getUserClient(accessToken);
  const extension = file.originalname.split('.').pop() || 'jpg';
  const storageKey = `${userId}/${randomUUID()}.${extension}`;

  // Storage RLS ("profile-photos: owner upload") requires the path's first
  // folder segment to equal auth.uid() — enforced by the DB itself, not
  // re-checked here; this call goes through the caller's own client.
  const { error: uploadError } = await client.storage.from(PHOTO_BUCKET).upload(storageKey, file.buffer, {
    contentType: file.mimetype,
    upsert: false,
  });
  if (uploadError) {
    throw new AppError('Failed to upload photo', 500, 'PHOTO_UPLOAD_FAILED');
  }

  const existingPhotos = await profileRepo.listPhotos(client, userId);
  const isFirstPhoto = existingPhotos.length === 0;

  const { data: signed } = await client.storage.from(PHOTO_BUCKET).createSignedUrl(storageKey, SIGNED_URL_EXPIRY_SECONDS);
  const publicishUrl = signed?.signedUrl ?? storageKey;

  const photo = await profileRepo.insertPhoto(client, userId, publicishUrl, storageKey, isFirstPhoto, existingPhotos.length);

  return {
    id: photo.id,
    url: publicishUrl,
    // No image-processing pipeline exists yet (no sharp/thumbnail service) —
    // thumbnailUrl intentionally equals the full-size signed URL for now.
    // Documented simplification, not a silent shortcut.
    thumbnailUrl: publicishUrl,
    isPrimary: photo.is_primary,
  };
}

export async function deletePhoto(accessToken: string, userId: string, photoId: string): Promise<void> {
  const client = getUserClient(accessToken);

  const photo = await profileRepo.findPhotoById(client, photoId);
  if (!photo || photo.user_id !== userId) {
    // Ownership check is defense-in-depth on top of RLS ("Users manage own
    // photos"), which would already prevent deleting someone else's row —
    // this just gives a clean 404 instead of relying solely on the delete
    // silently affecting zero rows.
    throw new NotFoundError('Photo not found');
  }

  if (photo.storage_key) {
    await client.storage.from(PHOTO_BUCKET).remove([photo.storage_key]).catch(() => undefined);
  }
  await profileRepo.deletePhotoById(client, photoId);
}

export async function setPrimaryPhoto(accessToken: string, userId: string, photoId: string): Promise<void> {
  const client = getUserClient(accessToken);

  const photo = await profileRepo.findPhotoById(client, photoId);
  if (!photo || photo.user_id !== userId) {
    throw new NotFoundError('Photo not found');
  }

  await profileRepo.clearPrimaryFlag(client, userId);
  await profileRepo.setPrimaryFlag(client, photoId);
}
