import { OnboardingStepConfig } from '@/features/onboarding/config/steps';
import { FullProfileFormValues } from '../schemas';

/**
 * Reusable service to calculate profile completion percentage
 * purely based on the configuration of steps and their Zod schemas.
 */
export function calculateProfileCompletion(
  steps: OnboardingStepConfig[],
  profileData: Partial<FullProfileFormValues>
): number {
  if (!steps || steps.length === 0) return 0;

  let totalFields = 0;
  let completedFields = 0;

  steps.forEach(step => {
    // We only calculate completion for steps that have a Zod schema defined
    if (step.schema && (step.schema as unknown as { shape: Record<string, unknown> }).shape) {
      const shape = (step.schema as unknown as { shape: Record<string, unknown> }).shape;
      const fieldKeys = Object.keys(shape);
      
      fieldKeys.forEach(key => {
        totalFields++;
        
        // Check if the data exists in the user's profile data
        const value = profileData[key as keyof FullProfileFormValues];
        
        // A field is considered complete if it's not null, undefined, or an empty string/array
        if (
          value !== undefined && 
          value !== null && 
          value !== '' && 
          (!Array.isArray(value) || value.length > 0)
        ) {
          completedFields++;
        }
      });
    }
  });

  if (totalFields === 0) return 100; // Edge case: no schema fields defined

  return Math.round((completedFields / totalFields) * 100);
}

/**
 * Returns a list of missing fields grouped by step configuration.
 */
export function getMissingProfileFields(
  steps: OnboardingStepConfig[],
  profileData: Partial<FullProfileFormValues>
) {
  const missingByStep: Record<string, string[]> = {};

  steps.forEach(step => {
    if (step.schema && (step.schema as unknown as { shape: Record<string, unknown> }).shape) {
      const shape = (step.schema as unknown as { shape: Record<string, unknown> }).shape;
      const fieldKeys = Object.keys(shape);
      const missingFields: string[] = [];
      
      fieldKeys.forEach(key => {
        const value = profileData[key as keyof FullProfileFormValues];
        if (
          value === undefined || 
          value === null || 
          value === '' || 
          (Array.isArray(value) && value.length === 0)
        ) {
          missingFields.push(key);
        }
      });

      if (missingFields.length > 0) {
        missingByStep[step.title] = missingFields;
      }
    }
  });

  return missingByStep;
}
