import { z } from 'zod';

const numberFromQuery = z.union([z.number(), z.string()]).transform((v) => Number(v));

export const feedQuerySchema = z.object({
  cursor: z.string().optional(),
  limit: numberFromQuery.optional().default(10),
  verifiedOnly: z.union([z.boolean(), z.string()]).optional().transform((v) => v === true || v === 'true'),
  premiumOnly: z.union([z.boolean(), z.string()]).optional().transform((v) => v === true || v === 'true'),
  onlineOnly: z.union([z.boolean(), z.string()]).optional().transform((v) => v === true || v === 'true'),
  minAge: numberFromQuery.optional(),
  maxAge: numberFromQuery.optional(),
  sect: z.string().optional(),
  practice: z.string().optional(),
  location: z.string().optional(),
  sortBy: z.enum(['best', 'active', 'newest']).optional().default('best'),
});

export const recommendationsQuerySchema = z.object({
  limit: numberFromQuery.optional().default(5),
});

export type FeedQuery = z.infer<typeof feedQuerySchema>;
