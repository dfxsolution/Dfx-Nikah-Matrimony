import { z } from 'zod';
import { ProfileSection } from './profile.types';

/**
 * Mirrors src/features/profile-forms/schemas/index.ts field-for-field —
 * these are the ALREADY-BUILT frontend forms, not invented fields. Kept as
 * a separate definition (backend has its own tsconfig/package boundary)
 * but must be changed in lockstep with the frontend schema if it changes.
 */
export const basicInfoSchema = z.object({
  gender: z.enum(['male', 'female']),
  dateOfBirth: z.string().min(1),
  maritalStatus: z.enum(['never_married', 'divorced', 'widowed', 'annulled']),
  hasChildren: z.boolean().optional(),
  childrenCount: z.number().int().min(0).optional(),
});

export const islamicDetailsSchema = z.object({
  sect: z.enum(['sunni', 'shia', 'just_muslim', 'other']),
  prayerFrequency: z.enum(['always', 'usually', 'sometimes', 'rarely', 'never']),
  religiousPractice: z.enum(['very_practicing', 'practicing', 'moderately_practicing', 'not_practicing']),
  revert: z.boolean().optional(),
});

export const personalDetailsSchema = z.object({
  height: z.number().min(100).max(250).optional(),
  weight: z.number().min(30).max(300).optional(),
  complexion: z.string().optional(),
  languages: z.array(z.string()).min(1),
});

export const professionalDetailsSchema = z.object({
  educationLevel: z.string().min(1),
  profession: z.string().min(1),
  incomeBand: z.string().optional(),
});

export const familyDetailsSchema = z.object({
  familyType: z.enum(['nuclear', 'joint', 'other']).optional(),
  fatherOccupation: z.string().optional(),
  motherOccupation: z.string().optional(),
  siblingsCount: z.number().int().min(0).optional(),
});

export const lifestyleSchema = z.object({
  diet: z.enum(['halal', 'vegetarian', 'vegan', 'other']).optional(),
  smoking: z.boolean().optional(),
  relocation: z.boolean().optional(),
});

export const aboutSchema = z.object({
  aboutMe: z.string().min(50).max(2000),
  partnerPreferences: z.string().min(50).max(2000),
});

// Widened to match the DB fix in 20260812001300_profile_field_alignment.sql.
export const privacySettingsSchema = z.object({
  profileVisibility: z.enum(['public', 'members', 'matches_only', 'hidden']).optional(),
  photoVisibility: z.enum(['public', 'members', 'matches_only', 'hidden', 'request']).optional(),
  showOnlineStatus: z.boolean().optional(),
});

export const sectionSchemas: Record<ProfileSection, z.ZodObject<z.ZodRawShape>> = {
  basic: basicInfoSchema,
  islamic: islamicDetailsSchema,
  personal: personalDetailsSchema,
  professional: professionalDetailsSchema,
  family: familyDetailsSchema,
  lifestyle: lifestyleSchema,
  about: aboutSchema,
  privacy: privacySettingsSchema,
};

export type BasicInfoInput = z.infer<typeof basicInfoSchema>;
export type IslamicDetailsInput = z.infer<typeof islamicDetailsSchema>;
export type PersonalDetailsInput = z.infer<typeof personalDetailsSchema>;
export type ProfessionalDetailsInput = z.infer<typeof professionalDetailsSchema>;
export type FamilyDetailsInput = z.infer<typeof familyDetailsSchema>;
export type LifestyleInput = z.infer<typeof lifestyleSchema>;
export type AboutInput = z.infer<typeof aboutSchema>;
export type PrivacySettingsInput = z.infer<typeof privacySettingsSchema>;
