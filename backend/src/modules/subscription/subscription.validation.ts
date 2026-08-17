import { z } from 'zod';

export const upgradeSchema = z.object({
  planId: z.string().uuid(),
  billingCycle: z.enum(['MONTHLY', 'QUARTERLY', 'YEARLY']),
});

export const cancelSchema = z.object({
  reason: z.string().max(500).optional(),
});

export type UpgradeInput = z.infer<typeof upgradeSchema>;
export type CancelInput = z.infer<typeof cancelSchema>;
