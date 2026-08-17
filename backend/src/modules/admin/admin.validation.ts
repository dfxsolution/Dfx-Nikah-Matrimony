import { z } from 'zod';

const numberFromQuery = z.union([z.number(), z.string()]).transform((v) => Number(v));

export const memberListQuerySchema = z.object({
  gender: z.enum(['male', 'female']).optional(), // matches the real stored values (see matching.service.ts's opposite())
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DELETED', 'BANNED']).optional(),
  tier: z.string().max(100).optional(), // subscription_plans.name — not a closed enum at the DB layer
  searchQuery: z.string().max(200).optional(),
  page: numberFromQuery.optional().default(1),
  pageSize: numberFromQuery.optional().default(20),
});

export const updateMemberStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED', 'DELETED', 'BANNED']),
  reason: z.string().max(500).optional(),
});

export const transactionsQuerySchema = z.object({
  status: z.enum(['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED']).optional(),
  page: numberFromQuery.optional().default(1),
  pageSize: numberFromQuery.optional().default(20),
});

export const auditLogQuerySchema = z.object({
  action: z.string().max(100).optional(),
  page: numberFromQuery.optional().default(1),
  pageSize: numberFromQuery.optional().default(20),
});

export const profileApprovalQuerySchema = z.object({
  page: numberFromQuery.optional().default(1),
  pageSize: numberFromQuery.optional().default(20),
});

/** Mirrors verification's reviewSchema exactly (same structure, profile-specific reason codes). */
export const reviewProfileSchema = z
  .object({
    action: z.enum(['APPROVE', 'REJECT']),
    reasonCode: z
      .enum(['INCOMPLETE_INFORMATION', 'INAPPROPRIATE_CONTENT', 'PHOTO_QUALITY_ISSUE', 'SUSPECTED_FAKE_PROFILE', 'POLICY_VIOLATION', 'OTHER'])
      .optional(),
    adminNote: z.string().max(1000).optional(),
  })
  .refine((data) => (data.action === 'REJECT' ? Boolean(data.reasonCode) : true), {
    message: 'reasonCode is required for REJECT',
    path: ['reasonCode'],
  });

export type MemberListQuery = z.infer<typeof memberListQuerySchema>;
export type UpdateMemberStatusInput = z.infer<typeof updateMemberStatusSchema>;
export type TransactionsQuery = z.infer<typeof transactionsQuerySchema>;
export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;
export type ProfileApprovalQuery = z.infer<typeof profileApprovalQuerySchema>;
export type ReviewProfileInput = z.infer<typeof reviewProfileSchema>;
