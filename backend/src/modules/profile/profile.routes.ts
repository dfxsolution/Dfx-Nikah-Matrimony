import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../../middleware/auth.middleware';
import * as controller from './profile.controller';

export const profileRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // matches profile-photos bucket file_size_limit
});

profileRouter.use(requireAuth);

/**
 * @openapi
 * /profile/me:
 *   get:
 *     tags: [Profile]
 *     summary: Get my complete profile
 *     description: >
 *       Stage 5B correction: `photos` is an array of PhotoResponse objects
 *       ({id,url,thumbnailUrl,isPrimary}) — previously bare signed-URL
 *       strings, which made photo delete/set-primary impossible for API
 *       callers to reference. See docs/STAGE-5B-PROFILE-APPROVAL.md.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Profile retrieved }
 *       401: { description: Missing or invalid token }
 */
profileRouter.get('/me', controller.getMyProfile);

/**
 * @openapi
 * /profile/{id}:
 *   get:
 *     tags: [Profile]
 *     summary: Get another user's profile (privacy-filtered by RLS)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Profile retrieved }
 *       404: { description: Profile not found or not visible to the caller }
 */
profileRouter.get('/:id', controller.getPublicProfile);

/**
 * @openapi
 * /profile/{section}:
 *   patch:
 *     tags: [Profile]
 *     summary: Update one profile section (basic, islamic, personal, professional, family, lifestyle, about, privacy)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: section
 *         required: true
 *         schema: { type: string, enum: [basic, islamic, personal, professional, family, lifestyle, about, privacy] }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { type: object, description: "Partial fields for the given section" }
 *     responses:
 *       200: { description: Section updated, returns updated completionScore }
 *       400: { description: Validation error, or basic section not completed yet }
 */
profileRouter.patch('/:section', controller.updateProfileSection);

/**
 * @openapi
 * /profile/photos/upload:
 *   post:
 *     tags: [Profile]
 *     summary: Upload a profile photo
 *     description: >
 *       Stage 5B correction: response now returns the full PhotoResponse
 *       ({id,url,thumbnailUrl,isPrimary}) instead of only {url,thumbnailUrl}
 *       — the id is required to later call DELETE /profile/photos/{photoId}
 *       or POST /profile/photos/{photoId}/primary. See
 *       docs/STAGE-5B-PROFILE-APPROVAL.md.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file: { type: string, format: binary }
 *     responses:
 *       201: { description: "Photo uploaded — response.data is a PhotoResponse ({id, url, thumbnailUrl, isPrimary})" }
 *       400: { description: Invalid file type or size }
 */
profileRouter.post('/photos/upload', upload.single('file'), controller.uploadPhoto);

/**
 * @openapi
 * /profile/photos/{photoId}:
 *   delete:
 *     tags: [Profile]
 *     summary: Delete a profile photo
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: photoId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Photo deleted }
 *       404: { description: Photo not found }
 */
profileRouter.delete('/photos/:photoId', controller.deletePhoto);

/**
 * @openapi
 * /profile/photos/{photoId}/primary:
 *   post:
 *     tags: [Profile]
 *     summary: Set a photo as the primary profile picture
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: photoId
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Primary photo updated }
 *       404: { description: Photo not found }
 */
profileRouter.post('/photos/:photoId/primary', controller.setPrimaryPhoto);
