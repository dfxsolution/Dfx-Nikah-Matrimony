import { OnboardingWizard } from '@/features/onboarding/components/OnboardingWizard';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Profile Setup | DFX Nikah',
  description: 'Set up your premium Islamic matrimonial profile.',
};

export default function OnboardingPage() {
  return <OnboardingWizard />;
}
