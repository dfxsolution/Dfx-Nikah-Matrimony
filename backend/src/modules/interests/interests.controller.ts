import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError } from '../../errors/AppError';
import * as interestsService from './interests.service';
import { sendInterestSchema, shortlistSchema } from './interests.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const sendInterest = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const { targetUserId } = sendInterestSchema.parse(req.body);
  const result = await interestsService.sendInterest(authUser.accessToken, authUser.id, targetUserId);
  sendSuccess(res, result.matched ? "It's a match!" : 'Interest sent', { success: true, interestId: result.interestId }, 201);
});

export const acceptInterest = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await interestsService.acceptInterest(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Interest accepted', { success: true, conversationId: result.conversationId });
});

export const rejectInterest = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await interestsService.rejectInterest(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Interest rejected', { success: true });
});

export const withdrawInterest = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await interestsService.withdrawInterest(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Interest withdrawn', { success: true });
});

export const toggleShortlist = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const { action } = shortlistSchema.parse(req.body);
  const isShortlisted = await interestsService.toggleShortlist(authUser.accessToken, authUser.id, req.params.id, action);
  sendSuccess(res, 'Shortlist updated', { success: true, isShortlisted });
});

export const getRelationshipStatus = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await interestsService.getRelationshipStatus(authUser.accessToken, authUser.id, req.params.userId);
  sendSuccess(res, 'Relationship status retrieved', result);
});
