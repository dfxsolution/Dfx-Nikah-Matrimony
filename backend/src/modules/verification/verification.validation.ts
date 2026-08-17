import { z } from 'zod';

export const submitVerificationSchema = z.object({
  documentTypeCode: z.enum(['PASSPORT', 'NATIONAL_ID', 'DRIVING_LICENSE']),
  documentNumber: z.string().min(1).max(255),
});

const numberFromQuery = z.union([z.number(), z.string()]).transform((v) => Number(v));

export const adminQueueQuerySchema = z.object({
  documentType: z.enum(['PASSPORT', 'NATIONAL_ID', 'DRIVING_LICENSE']).optional(),
  page: numberFromQuery.optional().default(1),
  pageSize: numberFromQuery.optional().default(20),
});

export const reviewSchema = z
  .object({
    action: z.enum(['APPROVE', 'REJECT', 'REQUEST_RESUBMIT']),
    reasonCode: z
      .enum(['DOCUMENT_UNCLEAR', 'DOCUMENT_EXPIRED', 'DOCUMENT_NOT_SUPPORTED', 'DOCUMENT_MISMATCH', 'SELFIE_MISMATCH', 'LIVENESS_FAILED', 'INVALID_DOCUMENT', 'OTHER'])
      .optional(),
    adminNote: z.string().max(1000).optional(),
  })
  .refine((data) => (data.action !== 'APPROVE' ? Boolean(data.reasonCode) : true), {
    message: 'reasonCode is required for REJECT and REQUEST_RESUBMIT',
    path: ['reasonCode'],
  });

export type SubmitVerificationInput = z.infer<typeof submitVerificationSchema>;
export type AdminQueueQuery = z.infer<typeof adminQueueQuerySchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
