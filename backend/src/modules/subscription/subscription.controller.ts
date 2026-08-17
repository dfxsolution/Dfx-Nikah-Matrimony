import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError } from '../../errors/AppError';
import * as service from './subscription.service';
import { cancelSchema, upgradeSchema } from './subscription.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const getPlans = asyncHandler(async (_req: Request, res: Response) => {
  const plans = await service.getPlans();
  sendSuccess(res, 'Subscription plans retrieved', plans);
});

export const getMySubscription = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const subscription = await service.getMySubscription(authUser.accessToken, authUser.id);
  sendSuccess(res, 'Subscription retrieved', subscription);
});

export const upgrade = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = upgradeSchema.parse(req.body);
  const result = await service.upgradePlan(authUser.accessToken, authUser.id, input);
  sendSuccess(res, 'Upgrade initiated', result);
});

export const cancel = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = cancelSchema.parse(req.body);
  const result = await service.cancelSubscription(authUser.accessToken, authUser.id, input);
  sendSuccess(res, 'Subscription cancelled', result);
});
