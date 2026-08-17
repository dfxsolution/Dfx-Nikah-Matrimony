import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError, ValidationError } from '../../errors/AppError';
import * as service from './verification.service';
import { adminQueueQuerySchema, reviewSchema, submitVerificationSchema } from './verification.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

type MulterFiles = Record<string, Express.Multer.File[]>;

export const submitVerification = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = submitVerificationSchema.parse(req.body);

  const files = req.files as MulterFiles | undefined;
  const front = files?.frontImage?.[0];
  const back = files?.backImage?.[0];
  const selfie = files?.selfieImage?.[0];

  if (!front || !selfie) {
    throw new ValidationError('frontImage and selfieImage are required');
  }

  const result = await service.submitVerification(authUser.accessToken, authUser.id, input, {
    front: { buffer: front.buffer, mimetype: front.mimetype, originalname: front.originalname },
    back: back ? { buffer: back.buffer, mimetype: back.mimetype, originalname: back.originalname } : undefined,
    selfie: { buffer: selfie.buffer, mimetype: selfie.mimetype, originalname: selfie.originalname },
  });

  sendSuccess(res, 'Verification submitted', result, 201);
});

export const getStatus = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await service.getStatus(authUser.accessToken, authUser.id);
  sendSuccess(res, 'Verification status retrieved', result);
});

export const adminListQueue = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const query = adminQueueQuerySchema.parse(req.query);
  const result = await service.adminListQueue(authUser.accessToken, query);
  sendSuccess(res, 'Verification queue retrieved', result.items);
});

export const adminReview = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = reviewSchema.parse(req.body);
  await service.adminReview(authUser.accessToken, authUser.id, req.params.id, input);
  sendSuccess(res, 'Verification reviewed', { success: true });
});
