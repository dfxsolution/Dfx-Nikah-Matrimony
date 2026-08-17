import { z } from 'zod';

const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'PLATFORM_ADMIN',
  'OPERATIONS_ADMIN',
  'VERIFICATION_TEAM',
  'TRUST_SAFETY_MODERATOR',
  'CUSTOMER_SUPPORT',
  'FINANCE_ADMIN',
  'MARKETING_ADMIN',
  'CMS_MANAGER',
  'ANALYTICS_ADMIN',
  'READ_ONLY_ADMIN',
] as const;

const numberFromQuery = z.union([z.number(), z.string()]).transform((v) => Number(v));

export const listAdminsQuerySchema = z.object({
  page: numberFromQuery.optional().default(1),
  pageSize: numberFromQuery.optional().default(20),
});

/**
 * Promotes an EXISTING registered member to admin — no admin-invite/email
 * system exists anywhere in this codebase (4A only has register/login), so
 * `userId` must reference a real, already-registered user rather than
 * inventing an invitation flow beyond what's built.
 */
export const createAdminSchema = z.object({
  userId: z.string().uuid(),
  adminRole: z.enum(ADMIN_ROLES),
  adminTitle: z.string().max(255).optional(),
});

export const updateAdminSchema = z
  .object({
    adminRole: z.enum(ADMIN_ROLES).optional(),
    adminTitle: z.string().max(255).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => data.adminRole !== undefined || data.adminTitle !== undefined || data.isActive !== undefined, {
    message: 'At least one field (adminRole, adminTitle, isActive) is required',
  });

export const updateFeatureFlagSchema = z.object({
  flag: z.string().min(1).max(100),
  isEnabled: z.boolean(),
  description: z.string().max(500).optional(),
});

export const updateBusinessSettingsSchema = z.object({
  businessName: z.string().max(255).optional(),
  supportEmail: z.string().email().optional(),
  supportPhone: z.string().max(50).optional(),
  officeAddress: z.string().max(1000).optional(),
  primaryColor: z.string().max(20).optional(),
  secondaryColor: z.string().max(20).optional(),
  seoTitle: z.string().max(255).optional(),
  seoDescription: z.string().max(1000).optional(),
  socialLinks: z.record(z.string(), z.string()).optional(),
});

export type ListAdminsQuery = z.infer<typeof listAdminsQuerySchema>;
export type CreateAdminInput = z.infer<typeof createAdminSchema>;
export type UpdateAdminInput = z.infer<typeof updateAdminSchema>;
export type UpdateFeatureFlagInput = z.infer<typeof updateFeatureFlagSchema>;
export type UpdateBusinessSettingsInput = z.infer<typeof updateBusinessSettingsSchema>;
