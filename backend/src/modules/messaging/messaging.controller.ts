import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { AuthenticationError } from '../../errors/AppError';
import * as service from './messaging.service';
import { conversationsQuerySchema, getOrCreateSchema, messagesQuerySchema, sendMessageSchema } from './messaging.validation';

function requireAuthUser(req: Request) {
  if (!req.authUser) throw new AuthenticationError();
  return req.authUser;
}

export const listConversations = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const { limit, offset } = conversationsQuerySchema.parse(req.query);
  const result = await service.listConversations(authUser.accessToken, authUser.id, limit, offset);
  sendSuccess(res, 'Conversations retrieved', result);
});

export const getOrCreateConversation = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const { profileId } = getOrCreateSchema.parse(req.body);
  const result = await service.getOrCreateConversation(authUser.accessToken, authUser.id, profileId);
  sendSuccess(res, 'Conversation ready', result);
});

export const listMessages = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const { limit, cursor } = messagesQuerySchema.parse(req.query);
  const result = await service.listMessages(authUser.accessToken, authUser.id, req.params.conversationId, limit, cursor);
  sendSuccess(res, 'Messages retrieved', result);
});

export const sendMessage = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const input = sendMessageSchema.parse(req.body);
  const result = await service.sendMessage(authUser.accessToken, authUser.id, req.params.conversationId, input);
  sendSuccess(res, 'Message sent', result, 201);
});

export const markMessageRead = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await service.markMessageRead(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Message marked as read', { success: true });
});

export const archiveConversation = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await service.archiveConversation(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Conversation archived', { success: true });
});

export const blockUser = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  await service.blockUser(authUser.accessToken, authUser.id, req.params.userId);
  sendSuccess(res, 'User blocked', { success: true });
});

export const createVoiceUploadUrl = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const result = await service.createVoiceUploadUrl(authUser.accessToken, authUser.id, req.params.conversationId);
  sendSuccess(res, 'Voice upload URL created', result, 201);
});

export const createVoicePlaybackUrl = asyncHandler(async (req: Request, res: Response) => {
  const authUser = requireAuthUser(req);
  const url = await service.createVoicePlaybackUrl(authUser.accessToken, authUser.id, req.params.id);
  sendSuccess(res, 'Voice playback URL created', { url });
});
