import { 
  basicInfoSchema, 
  islamicDetailsSchema, 
  personalDetailsSchema, 
  professionalDetailsSchema, 
  familyDetailsSchema,
  lifestyleSchema,
  aboutSchema,
  privacySettingsSchema
} from '@/features/profile-forms/schemas';
import { ZodSchema } from 'zod';

export type OnboardingStepId = 
  | 'welcome' 
  | 'basic_info' 
  | 'islamic_details' 
  | 'personal_details' 
  | 'professional_details' 
  | 'family_details'
  | 'lifestyle'
  | 'about_me'
  | 'photo_upload'
  | 'identity_verification'
  | 'review';

export interface OnboardingStepConfig {
  id: OnboardingStepId;
  title: string;
  description?: string;
  schema?: ZodSchema<unknown>;
  isSkippable?: boolean;
}

export const onboardingFlowConfig: OnboardingStepConfig[] = [
  {
    id: 'welcome',
    title: 'Welcome to DFX',
    description: 'Let\'s set up your profile to find your perfect match.',
    isSkippable: false,
  },
  {
    id: 'basic_info',
    title: 'Basic Information',
    description: 'Tell us the basics about yourself.',
    schema: basicInfoSchema,
    isSkippable: false,
  },
  {
    id: 'islamic_details',
    title: 'Islamic Details',
    description: 'Your spiritual practice and beliefs.',
    schema: islamicDetailsSchema,
    isSkippable: false,
  },
  {
    id: 'personal_details',
    title: 'Personal Details',
    description: 'A little more about your physical appearance and languages.',
    schema: personalDetailsSchema,
    isSkippable: false,
  },
  {
    id: 'professional_details',
    title: 'Education & Career',
    description: 'Your professional background.',
    schema: professionalDetailsSchema,
    isSkippable: true,
  },
  {
    id: 'family_details',
    title: 'Family Details',
    description: 'Tell us a bit about your family background.',
    schema: familyDetailsSchema,
    isSkippable: true,
  },
  {
    id: 'lifestyle',
    title: 'Lifestyle',
    description: 'Diet, habits, and relocation preferences.',
    schema: lifestyleSchema,
    isSkippable: true,
  },
  {
    id: 'about_me',
    title: 'About You & Preferences',
    description: 'Describe yourself and what you are looking for in a partner.',
    schema: aboutSchema,
    isSkippable: false,
  },
  {
    id: 'photo_upload',
    title: 'Profile Photos',
    description: 'Upload photos to increase your chances of finding a match.',
    isSkippable: true,
  },
  {
    id: 'identity_verification',
    title: 'Verify Identity',
    description: 'Build trust by verifying your identity (highly recommended).',
    isSkippable: true,
  },
  {
    id: 'review',
    title: 'Privacy & Review',
    description: 'Set your privacy preferences and finalize your profile.',
    schema: privacySettingsSchema,
    isSkippable: false,
  },
];
