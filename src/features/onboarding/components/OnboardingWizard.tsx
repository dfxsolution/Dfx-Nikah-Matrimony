'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import { useOnboardingStore } from '../store/useOnboardingStore';
import { useVerificationStore } from '@/stores/verification.store';
import { onboardingFlowConfig, OnboardingStepId } from '../config/steps';
import { OnboardingLayout } from '@/components/shared/layouts/OnboardingLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, ShieldAlert, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

import { BasicInfoForm } from '@/features/profile-forms/components/forms/BasicInfoForm';
import {
  IslamicDetailsForm,
  ProfessionalDetailsForm,
  PersonalDetailsForm,
  FamilyDetailsForm,
  LifestyleForm,
  AboutForm,
  PrivacySettingsForm,
} from '@/features/profile-forms/components/forms/ProfileForms';
import { MediaUploader } from '@/features/profile-forms/components/MediaUploader';
import { IdentityVerificationStep } from './IdentityVerificationStep';

// ─────────────────────────────────────────────────────────────────────────────
// Step component registry — maps each step ID to its UI component
// ─────────────────────────────────────────────────────────────────────────────
const StepComponents: Record<OnboardingStepId, React.ElementType> = {
  'welcome': ({ onNext }: { onNext: () => void }) => (
    <div className="text-center space-y-6 py-4">
      <p className="text-base text-muted-foreground leading-relaxed max-w-sm mx-auto">
        Welcome to DFX Nikah. Let&apos;s build your profile so you can start finding
        meaningful connections in a halal, secure environment.
      </p>
      <button
        className="w-full px-8 py-3 bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold rounded-xl shadow-sm hover:opacity-90 transition-opacity text-sm"
        onClick={onNext}
      >
        Start Building Profile
      </button>
    </div>
  ),
  'basic_info': ({ defaultValues, onSubmit }) => <BasicInfoForm defaultValues={defaultValues} onSubmit={onSubmit} />,
  'islamic_details': ({ defaultValues, onSubmit }) => <IslamicDetailsForm defaultValues={defaultValues} onSubmit={onSubmit} />,
  'personal_details': ({ defaultValues, onSubmit }) => <PersonalDetailsForm defaultValues={defaultValues} onSubmit={onSubmit} />,
  'professional_details': ({ defaultValues, onSubmit }) => <ProfessionalDetailsForm defaultValues={defaultValues} onSubmit={onSubmit} />,
  'family_details': ({ defaultValues, onSubmit }) => <FamilyDetailsForm defaultValues={defaultValues} onSubmit={onSubmit} />,
  'lifestyle': ({ defaultValues, onSubmit }) => <LifestyleForm defaultValues={defaultValues} onSubmit={onSubmit} />,
  'about_me': ({ defaultValues, onSubmit }) => <AboutForm defaultValues={defaultValues} onSubmit={onSubmit} />,
  'photo_upload': ({ onNext }: { onNext: () => void }) => (
    <div className="space-y-6">
      <MediaUploader
        maxFiles={3}
        onUpload={async (file) => {
          console.log('[DEV] Photo upload placeholder:', file);
          await new Promise((resolve) => setTimeout(resolve, 800));
        }}
      />
      <div className="flex justify-end pt-4 border-t border-border mt-6">
        <Button onClick={onNext} className="px-8 bg-primary text-primary-foreground rounded-xl text-sm font-semibold">
          Continue
        </Button>
      </div>
    </div>
  ),
  'identity_verification': ({ onNext }: { onNext: () => void }) => (
    <IdentityVerificationStep onNext={onNext} onSkip={onNext} />
  ),
  'review': ({ defaultValues, onSubmit }) => (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Almost done! Set your privacy preferences before submitting your profile.
      </p>
      <PrivacySettingsForm defaultValues={defaultValues} onSubmit={onSubmit} />
    </div>
  ),
};

// ─────────────────────────────────────────────────────────────────────────────
// Dynamic Completion Screen
//
// Reads actual identity verification status from useVerificationStore.
// Does NOT hardcode "Under Review" — reflects the real submission state.
// IMPORTANT: Does NOT call logout() or clearSession(). Auth is preserved.
// ─────────────────────────────────────────────────────────────────────────────
function CompletionScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const getUserVerification = useVerificationStore((state) => state.getUserVerification);
  const userId = user?.id || 'usr-current';
  const verificationRecord = getUserVerification(userId);

  const verificationStatus = verificationRecord?.status ?? 'NOT_STARTED';

  const verificationLabel: Record<string, string> = {
    NOT_STARTED: 'Not Submitted',
    UNVERIFIED: 'Not Submitted',
    PENDING: 'Submitted — Awaiting Review',
    UNDER_REVIEW: 'Under Review',
    APPROVED: 'Approved ✓',
    VERIFIED: 'Verified ✓',
    REJECTED: 'Action Required',
    RESUBMISSION_REQUIRED: 'Resubmission Requested',
    EXPIRED: 'Expired',
  };

  const statusLabel = verificationLabel[verificationStatus] ?? 'Not Submitted';
  const isUnderReview = verificationStatus === 'UNDER_REVIEW' || verificationStatus === 'PENDING';
  const isApproved = verificationStatus === 'APPROVED' || verificationStatus === 'VERIFIED';
  const isNotSubmitted = verificationStatus === 'NOT_STARTED' || verificationStatus === 'UNVERIFIED';

  return (
    <div className="min-h-screen bg-[#FAF7F5] flex items-center justify-center px-4 font-sans">
      <div className="w-full max-w-md text-center space-y-8">
        {/* Success icon */}
        <div className="flex justify-center">
          <div className="h-20 w-20 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Your Profile is Ready!
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            You&apos;re all set to start your journey on DFX Nikah.
          </p>
        </div>

        {/* Status summary — dynamically read from actual store state */}
        <div className="bg-white rounded-2xl border border-border/50 shadow-sm p-6 text-left space-y-4">
          <h2 className="text-xs font-bold text-muted-foreground tracking-widest uppercase">
            Your Status
          </h2>

          {/* Profile completion */}
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Profile</p>
              <p className="text-xs text-emerald-600 font-medium">Complete</p>
            </div>
          </div>

          {/* Identity verification — dynamic state, never hardcoded */}
          <div className="flex items-center gap-3">
            {isApproved ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
            ) : isUnderReview ? (
              <Clock className="h-5 w-5 text-amber-500 shrink-0" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-muted-foreground shrink-0" />
            )}
            <div>
              <p className="text-sm font-semibold text-foreground">Identity Verification</p>
              <p className={`text-xs font-medium ${isApproved ? 'text-emerald-600' : isUnderReview ? 'text-amber-600' : 'text-muted-foreground'}`}>
                {statusLabel}
              </p>
              {isNotSubmitted && (
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  You can verify your identity anytime from Settings.
                </p>
              )}
              {isUnderReview && (
                <p className="text-[11px] text-amber-600/80 mt-0.5">
                  Our compliance team will review within 1–2 business days.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* CTA — navigates to /home, auth session preserved */}
        <Button
          className="w-full h-12 bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold rounded-xl shadow-sm hover:opacity-90 transition-opacity text-sm"
          onClick={() => router.push('/home')}
        >
          Continue to DFX Nikah <ArrowRight className="ml-2 h-4 w-4" />
        </Button>

        <p className="text-[11px] text-muted-foreground/60">
          You are now logged in as a DFX Nikah member.
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OnboardingWizard — main wizard orchestrator
// ─────────────────────────────────────────────────────────────────────────────
export function OnboardingWizard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  const {
    currentStepIndex,
    draftData,
    nextStep,
    prevStep,
    updateDraft,
    markOnboardingComplete,
  } = useOnboardingStore();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(t);
  }, []);

  if (!mounted) return null;

  // Show the completion/success screen after wizard finishes
  if (showCompletion) {
    return <CompletionScreen />;
  }

  const currentStepConfig = onboardingFlowConfig[currentStepIndex];
  const StepComponent = StepComponents[currentStepConfig.id] || StepComponents['welcome'];
  const totalSteps = onboardingFlowConfig.length;

  const handleNext = async (data?: Record<string, unknown>) => {
    if (data) {
      updateDraft(data);
    }

    const isLastStep = currentStepIndex === totalSteps - 1;

    if (isLastStep) {
      setIsSaving(true);
      // Simulate async profile submission (replace with real API call on integration)
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setIsSaving(false);

      // Mark onboarding as complete — does NOT call logout() or clearSession()
      // Auth session remains intact. Dashboard becomes accessible.
      markOnboardingComplete();

      // Show dynamic completion screen instead of navigating immediately
      setShowCompletion(true);
    } else {
      nextStep();
    }
  };

  const handleBack = () => {
    if (currentStepIndex === 0) {
      // On the welcome step, back goes to /home (user is already authenticated)
      // NOT to /auth/login and NOT to the public landing page
      router.push('/home');
    } else {
      prevStep();
    }
  };

  return (
    <OnboardingLayout
      title={currentStepConfig.title}
      subtitle={currentStepConfig.description}
      currentStepIndex={currentStepIndex}
      totalSteps={totalSteps}
      onBack={handleBack}
      canSkip={currentStepConfig.isSkippable}
      onSkip={() => handleNext()}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className="min-h-[300px]"
        >
          <StepComponent
            defaultValues={draftData}
            onSubmit={handleNext}
            onNext={() => handleNext()}
            isLoading={isSaving}
          />
        </motion.div>
      </AnimatePresence>
    </OnboardingLayout>
  );
}
