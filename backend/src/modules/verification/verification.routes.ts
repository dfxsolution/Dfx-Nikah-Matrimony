import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireScope } from '../../middleware/authorize.middleware';
import * as controller from './verification.controller';

export const verificationRouter = Router();
export const adminVerificationRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // matches verification-documents bucket file_size_limit
});

verificationRouter.use(requireAuth);

/**
 * @openapi
 * /verification/submit:
 *   post:
 *     tags: [Verification]
 *     summary: Submit identity verification documents
 *     description: >
 *       One active case per user (DB UNIQUE constraint). Resubmission is only
 *       accepted from REJECTED/RESUBMIT status. No liveness provider is
 *       configured — selfies are recorded as SUBMITTED only, never as
 *       biometrically verified.
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [documentTypeCode, documentNumber, frontImage, selfieImage]
 *             properties:
 *               documentTypeCode: { type: string, enum: [PASSPORT, NATIONAL_ID, DRIVING_LICENSE] }
 *               documentNumber: { type: string }
 *               frontImage: { type: string, format: binary }
 *               backImage: { type: string, format: binary }
 *               selfieImage: { type: string, format: binary }
 *     responses:
 *       201: { description: Verification submitted }
 *       400: { description: Validation error }
 *       409: { description: Already under review or already verified }
 */
verificationRouter.post(
  '/submit',
  upload.fields([
    { name: 'frontImage', maxCount: 1 },
    { name: 'backImage', maxCount: 1 },
    { name: 'selfieImage', maxCount: 1 },
  ]),
  controller.submitVerification,
);

/**
 * @openapi
 * /verification/status:
 *   get:
 *     tags: [Verification]
 *     summary: Get the caller's own verification status
 *     description: >
 *       Never returns documentNumber or raw document image URLs — only
 *       status, level, and a safe (mapped) rejection reason if applicable.
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Verification status retrieved }
 */
verificationRouter.get('/status', controller.getStatus);

adminVerificationRouter.use(requireAuth, requireScope('ADMIN', 'SUPER_ADMIN'));

/**
 * @openapi
 * /admin/verification/pending:
 *   get:
 *     tags: [Verification]
 *     summary: List verification cases awaiting review (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: documentType
 *         schema: { type: string, enum: [PASSPORT, NATIONAL_ID, DRIVING_LICENSE] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: pageSize
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Queue retrieved, with short-lived (5min) signed image URLs }
 *       403: { description: Caller is not an admin }
 */
adminVerificationRouter.get('/pending', controller.adminListQueue);

/**
 * @openapi
 * /admin/verification/{id}/review:
 *   post:
 *     tags: [Verification]
 *     summary: Approve, reject, or request resubmission for a verification case (ADMIN only)
 *     description: >
 *       Optimistic-concurrency guarded — a case already reviewed by another
 *       admin returns 409 rather than allowing a second, conflicting
 *       decision. Every outcome is written to audit_logs.
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [action]
 *             properties:
 *               action: { type: string, enum: [APPROVE, REJECT, REQUEST_RESUBMIT] }
 *               reasonCode: { type: string, enum: [DOCUMENT_UNCLEAR, DOCUMENT_EXPIRED, DOCUMENT_NOT_SUPPORTED, DOCUMENT_MISMATCH, SELFIE_MISMATCH, LIVENESS_FAILED, INVALID_DOCUMENT, OTHER] }
 *               adminNote: { type: string }
 *     responses:
 *       200: { description: Verification reviewed }
 *       403: { description: Caller is not an admin }
 *       404: { description: Verification case not found }
 *       409: { description: Not awaiting review, or already reviewed by another admin }
 */
adminVerificationRouter.post('/:id/review', controller.adminReview);
