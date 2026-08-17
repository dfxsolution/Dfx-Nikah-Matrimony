import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError } from '../../errors/AppError';
import * as matchingService from './matching.service';
import { feedQuerySchema, recommendationsQuerySchema } from './matching.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const getFeed = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const query = feedQuerySchema.parse(req.query);
  const result = await matchingService.getFeed(authUser.accessToken, authUser.id, query);
  sendSuccess(res, 'Match feed retrieved', result);
});

export const getRecommendations = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const { limit } = recommendationsQuerySchema.parse(req.query);
  const result = await matchingService.getRecommendations(authUser.accessToken, authUser.id, limit);
  sendSuccess(res, 'Recommendations retrieved', result);
});

export const getMatchDetail = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await matchingService.getMatchDetail(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Match detail retrieved', result);
});
