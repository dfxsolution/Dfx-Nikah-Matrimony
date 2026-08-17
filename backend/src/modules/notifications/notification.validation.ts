import { z } from 'zod';

const numberFromQuery = z.union([z.number(), z.string()]).transform((v) => Number(v));

/** limit/offset — the convention already used by NOTIF.001 and the
 * conversation list. No third pagination style is introduced. */
export const listNotificationsQuerySchema = z.object({
  limit: numberFromQuery.optional().default(20),
  offset: numberFromQuery.optional().default(0),
  unreadOnly: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === 'true'),
});

export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;
