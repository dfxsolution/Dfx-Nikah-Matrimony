import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError, ValidationError } from '../../errors/AppError';
import * as profileService from './profile.service';
import { PROFILE_SECTIONS, ProfileSection } from './profile.types';
import { sectionSchemas } from './profile.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const getMyProfile = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const profile = await profileService.getMyProfile(authUser.accessToken, authUser.id);
  sendSuccess(res, 'Profile retrieved', profile);
});

export const getPublicProfile = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const profile = await profileService.getPublicProfile(authUser.accessToken, req.params.id);
  sendSuccess(res, 'Profile retrieved', profile);
});

export const updateProfileSection = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const section = req.params.section as ProfileSection;

  if (!PROFILE_SECTIONS.includes(section)) {
    throw new ValidationError(`Unknown profile section: ${section}`);
  }

  const parsed = sectionSchemas[section].partial().parse(req.body);
  const result = await profileService.updateProfileSection(authUser.accessToken, authUser.id, section, parsed);
  sendSuccess(res, 'Profile section updated', { success: true, completionScore: result.completionScore });
});

export const uploadPhoto = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  if (!req.file) {
    throw new ValidationError('No file uploaded');
  }
  const photo = await profileService.uploadPhoto(authUser.accessToken, authUser.id, {
    buffer: req.file.buffer,
    mimetype: req.file.mimetype,
    originalname: req.file.originalname,
  });
  // Stage 5B correction: return the full PhotoResponse (id/url/thumbnailUrl/
  // isPrimary) — previously only {url,thumbnailUrl} was sent, discarding the
  // id the frontend needs for delete/set-primary. See
  // docs/STAGE-5B-PROFILE-APPROVAL.md.
  sendSuccess(res, 'Photo uploaded', photo, 201);
});

export const deletePhoto = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await profileService.deletePhoto(authUser.accessToken, authUser.id, req.params.photoId);
  sendSuccess(res, 'Photo deleted', { success: true });
});

export const setPrimaryPhoto = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await profileService.setPrimaryPhoto(authUser.accessToken, authUser.id, req.params.photoId);
  sendSuccess(res, 'Primary photo updated', { success: true });
});
