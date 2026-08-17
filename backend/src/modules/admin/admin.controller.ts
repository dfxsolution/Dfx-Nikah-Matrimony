import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError } from '../../errors/AppError';
import * as service from './admin.service';
import {
  auditLogQuerySchema,
  memberListQuerySchema,
  profileApprovalQuerySchema,
  reviewProfileSchema,
  transactionsQuerySchema,
  updateMemberStatusSchema,
} from './admin.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const listMembers = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const query = memberListQuerySchema.parse(req.query);
  const result = await service.listMembers(authUser.accessToken, query);
  sendSuccess(res, 'Members retrieved', result);
});

export const getMemberDetail = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await service.getMemberDetail(authUser.accessToken, req.params.id);
  sendSuccess(res, 'Member detail retrieved', result);
});

export const updateMemberStatus = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = updateMemberStatusSchema.parse(req.body);
  const result = await service.updateMemberStatus(authUser.accessToken, authUser.id, req.params.id, input);
  sendSuccess(res, 'Member status updated', result);
});

export const listTransactions = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const query = transactionsQuerySchema.parse(req.query);
  const result = await service.listTransactions(authUser.accessToken, query);
  sendSuccess(res, 'Transactions retrieved', result);
});

export const listAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const query = auditLogQuerySchema.parse(req.query);
  const result = await service.listAuditLogs(authUser.accessToken, query);
  sendSuccess(res, 'Audit logs retrieved', result);
});

export const listPendingProfileApprovals = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const query = profileApprovalQuerySchema.parse(req.query);
  const result = await service.listPendingProfileApprovals(authUser.accessToken, query);
  sendSuccess(res, 'Pending profile approvals retrieved', result);
});

export const reviewProfile = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = reviewProfileSchema.parse(req.body);
  const result = await service.reviewProfile(authUser.accessToken, authUser.id, req.params.userId, input);
  sendSuccess(res, 'Profile reviewed', result);
});
