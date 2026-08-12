import { z } from 'zod';

export const basicInfoSchema = z.object({
  gender: z.enum(['male', 'female'], { message: 'Please select a gender' }),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  maritalStatus: z.enum(['never_married', 'divorced', 'widowed', 'annulled'], { message: 'Please select your marital status' }),
  hasChildren: z.boolean().optional(),
  childrenCount: z.number().optional(),
});

export const islamicDetailsSchema = z.object({
  sect: z.enum(['sunni', 'shia', 'just_muslim', 'other'], { message: 'Please select a sect' }),
  prayerFrequency: z.enum(['always', 'usually', 'sometimes', 'rarely', 'never'], { message: 'Please indicate your prayer habits' }),
  religiousPractice: z.enum(['very_practicing', 'practicing', 'moderately_practicing', 'not_practicing'], { message: 'Please select your practice level' }),
  revert: z.boolean().default(false),
});

export const personalDetailsSchema = z.object({
  height: z.number().min(100).max(250).optional(), // in cm
  weight: z.number().min(30).max(300).optional(), // in kg
  complexion: z.string().optional(),
  languages: z.array(z.string()).min(1, 'Please select at least one language'),
});

export const professionalDetailsSchema = z.object({
  educationLevel: z.string().min(1, 'Education level is required'),
  profession: z.string().min(1, 'Profession is required'),
  incomeBand: z.string().optional(),
});

export const familyDetailsSchema = z.object({
  familyType: z.enum(['nuclear', 'joint', 'other']).optional(),
  fatherOccupation: z.string().optional(),
  motherOccupation: z.string().optional(),
  siblingsCount: z.number().optional(),
});

export const lifestyleSchema = z.object({
  diet: z.enum(['halal', 'vegetarian', 'vegan', 'other']).optional(),
  smoking: z.boolean().default(false),
  relocation: z.boolean().default(false),
});

export const aboutSchema = z.object({
  aboutMe: z.string().min(50, 'Please write at least 50 characters about yourself').max(2000),
  partnerPreferences: z.string().min(50, 'Please write at least 50 characters about your preferences').max(2000),
});

export const privacySettingsSchema = z.object({
  profileVisibility: z.enum(['public', 'members', 'matches_only', 'hidden']).default('members'),
  photoVisibility: z.enum(['public', 'members', 'matches_only', 'hidden', 'request']).default('members'),
  showOnlineStatus: z.boolean().default(true),
});

// Comprehensive schema that merges all of them for a full profile update
export const fullProfileSchema = basicInfoSchema
  .merge(islamicDetailsSchema)
  .merge(personalDetailsSchema)
  .merge(professionalDetailsSchema)
  .merge(familyDetailsSchema)
  .merge(lifestyleSchema)
  .merge(aboutSchema)
  .merge(privacySettingsSchema);

export type BasicInfoFormValues = z.infer<typeof basicInfoSchema>;
export type IslamicDetailsFormValues = z.infer<typeof islamicDetailsSchema>;
export type PersonalDetailsFormValues = z.infer<typeof personalDetailsSchema>;
export type ProfessionalDetailsFormValues = z.infer<typeof professionalDetailsSchema>;
export type FamilyDetailsFormValues = z.infer<typeof familyDetailsSchema>;
export type LifestyleFormValues = z.infer<typeof lifestyleSchema>;
export type AboutFormValues = z.infer<typeof aboutSchema>;
export type PrivacySettingsFormValues = z.infer<typeof privacySettingsSchema>;
export type FullProfileFormValues = z.infer<typeof fullProfileSchema>;
