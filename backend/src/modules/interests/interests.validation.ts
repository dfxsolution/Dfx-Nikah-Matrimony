import { z } from 'zod';

export const sendInterestSchema = z.object({
  targetUserId: z.string().uuid('targetUserId must be a valid UUID'),
});

export const shortlistSchema = z.object({
  action: z.enum(['add', 'remove']),
});

export type SendInterestInput = z.infer<typeof sendInterestSchema>;
export type ShortlistInput = z.infer<typeof shortlistSchema>;
