import { z } from 'zod';

const numberFromQuery = z.union([z.number(), z.string()]).transform((v) => Number(v));

export const conversationsQuerySchema = z.object({
  limit: numberFromQuery.optional().default(20),
  offset: numberFromQuery.optional().default(0),
  search: z.string().optional(),
});

export const messagesQuerySchema = z.object({
  limit: numberFromQuery.optional().default(30),
  cursor: z.string().optional(),
});

/**
 * Only TEXT and VOICE are client-sendable. SYSTEM_NOTICE/INTEREST_ACCEPTED
 * exist in the schema but are system-generated only — accepting them from a
 * client would let a member forge official-looking system messages.
 */
export const sendMessageSchema = z
  .object({
    type: z.enum(['TEXT', 'VOICE']).default('TEXT'),
    content: z.string().max(4000).optional(),
    url: z.string().optional(),
    durationMs: z.number().int().positive().optional(),
  })
  .refine((data) => (data.type === 'TEXT' ? Boolean(data.content?.trim()) : true), {
    message: 'content is required for a TEXT message',
    path: ['content'],
  })
  .refine((data) => (data.type === 'VOICE' ? Boolean(data.url) : true), {
    message: 'url is required for a VOICE message',
    path: ['url'],
  });

export const getOrCreateSchema = z.object({
  profileId: z.string().uuid('profileId must be a valid UUID'),
});

export type ConversationsQuery = z.infer<typeof conversationsQuerySchema>;
export type MessagesQuery = z.infer<typeof messagesQuerySchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
