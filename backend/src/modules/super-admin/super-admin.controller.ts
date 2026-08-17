import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError } from '../../errors/AppError';
import * as service from './super-admin.service';
import {
  createAdminSchema,
  listAdminsQuerySchema,
  updateAdminSchema,
  updateBusinessSettingsSchema,
  updateFeatureFlagSchema,
} from './super-admin.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await service.getPlatformStats(authUser.accessToken);
  sendSuccess(res, 'Platform stats retrieved', result);
});

export const listAdmins = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const query = listAdminsQuerySchema.parse(req.query);
  const result = await service.listAdmins(authUser.accessToken, query.page, query.pageSize);
  sendSuccess(res, 'Admins retrieved', result);
});

export const getAdminDetail = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await service.getAdminDetail(authUser.accessToken, req.params.id);
  sendSuccess(res, 'Admin detail retrieved', result);
});

export const createAdmin = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = createAdminSchema.parse(req.body);
  const result = await service.createAdmin(authUser.accessToken, authUser.id, input);
  sendSuccess(res, 'Admin created', result, 201);
});

export const updateAdmin = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = updateAdminSchema.parse(req.body);
  const result = await service.updateAdmin(authUser.accessToken, authUser.id, req.params.id, input);
  sendSuccess(res, 'Admin updated', result);
});

export const deactivateAdmin = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await service.deactivateAdmin(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Admin deactivated', { success: true });
});

export const getPermissionMatrix = asyncHandler(async (req: Request, res: Response) => {
  requireAuthUser(req);
  sendSuccess(res, 'Permission matrix retrieved', service.getPermissionMatrix());
});

export const listFeatureFlags = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await service.listFeatureFlags(authUser.accessToken);
  sendSuccess(res, 'Feature flags retrieved', result);
});

export const updateFeatureFlag = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = updateFeatureFlagSchema.parse(req.body);
  const result = await service.updateFeatureFlag(authUser.accessToken, authUser.id, input);
  sendSuccess(res, 'Feature flag updated', result);
});

export const getBusinessSettings = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await service.getBusinessSettings(authUser.accessToken);
  sendSuccess(res, 'Business settings retrieved', result);
});

export const updateBusinessSettings = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = updateBusinessSettingsSchema.parse(req.body);
  const result = await service.updateBusinessSettings(authUser.accessToken, authUser.id, input);
  sendSuccess(res, 'Business settings updated', result);
});
