'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOnboardingStore } from '../store/useOnboardingStore';
import { useVerificationStatus } from '@/features/verification/hooks/useVerificationQueries';
import { onboardingFlowConfig, OnboardingStepId } from '../config/steps';
import { OnboardingLayout } from '@/components/shared/layouts/OnboardingLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, ShieldAlert, ArrowRight, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMyProfile, useUpdateProfileSection, useUploadProfilePhoto } from '@/features/profile/hooks/useProfileQueries';
import { ProfileSection } from '@/features/profile/api/profileApi';
import { extractDraftFromProfile, hasCompletedOnboardingBackend } from '../utils/profileToDraft';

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
// Each onboarding step that collects profile data maps 1:1 onto a real
// backend profile section (PATCH /profile/:section) — see
// backend/src/modules/profile/profile.types.ts PROFILE_SECTIONS. Steps not
// listed here (welcome, photo_upload, identity_verification) don't save a
// profile section directly.
// ─────────────────────────────────────────────────────────────────────────────
const SECTION_BY_STEP: Partial<Record<OnboardingStepId, ProfileSection>> = {
  basic_info: 'basic',
  islamic_details: 'islamic',
  personal_details: 'personal',
  professional_details: 'professional',
  family_details: 'family',
  lifestyle: 'lifestyle',
  about_me: 'about',
  review: 'privacy',
};

// Named component (not an inline arrow assigned to a lowercase object key) so
// it's recognized as a real component by the rules-of-hooks lint check — it
// genuinely uses useUploadProfilePhoto()/useState internally.
function PhotoUploadStep({ onNext }: { onNext: () => void }) {
  const uploadMutation = useUploadProfilePhoto();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <MediaUploader
        maxFiles={3}
        onUpload={async (file) => {
          setError(null);
          try {
            // Real upload (POST /profile/photos/upload) — no client-side
            // blob URL is treated as persisted; the photo only "exists"
            // once the backend confirms it.
            await uploadMutation.mutateAsync(file);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to upload photo. Please try again.');
          }
        }}
      />
      {error && (
        <div className="p-3 bg-destructive/10 text-destructive text-xs rounded-xl flex items-center gap-2 font-medium">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      <div className="flex justify-end pt-4 border-t border-border mt-6">
        <Button onClick={onNext} className="px-8 bg-primary text-primary-foreground rounded-xl text-sm font-semibold">
          Continue
        </Button>
      </div>
    </div>
  );
}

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
  'basic_info': ({ defaultValues, onSubmit, isLoading }) => <BasicInfoForm defaultValues={defaultValues} onSubmit={onSubmit} isLoading={isLoading} />,
  'islamic_details': ({ defaultValues, onSubmit, isLoading }) => <IslamicDetailsForm defaultValues={defaultValues} onSubmit={onSubmit} isLoading={isLoading} />,
  'personal_details': ({ defaultValues, onSubmit, isLoading }) => <PersonalDetailsForm defaultValues={defaultValues} onSubmit={onSubmit} isLoading={isLoading} />,
  'professional_details': ({ defaultValues, onSubmit, isLoading }) => <ProfessionalDetailsForm defaultValues={defaultValues} onSubmit={onSubmit} isLoading={isLoading} />,
  'family_details': ({ defaultValues, onSubmit, isLoading }) => <FamilyDetailsForm defaultValues={defaultValues} onSubmit={onSubmit} isLoading={isLoading} />,
  'lifestyle': ({ defaultValues, onSubmit, isLoading }) => <LifestyleForm defaultValues={defaultValues} onSubmit={onSubmit} isLoading={isLoading} />,
  'about_me': ({ defaultValues, onSubmit, isLoading }) => <AboutForm defaultValues={defaultValues} onSubmit={onSubmit} isLoading={isLoading} />,
  'photo_upload': PhotoUploadStep,
  'identity_verification': ({ onNext }: { onNext: () => void }) => (
    <IdentityVerificationStep onNext={onNext} onSkip={onNext} />
  ),
  'review': ({ defaultValues, onSubmit, isLoading }) => (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Almost done! Set your privacy preferences before submitting your profile.
      </p>
      <PrivacySettingsForm defaultValues={defaultValues} onSubmit={onSubmit} isLoading={isLoading} />
    </div>
  ),
};

// ─────────────────────────────────────────────────────────────────────────────
// Dynamic Completion Screen
//
// Reads actual identity verification status from the real backend
// (GET /verification/status via useVerificationStatus) — Stage 8. Does NOT
// hardcode "Under Review" — reflects the real submission state.
// IMPORTANT: Does NOT call logout() or clearSession(). Auth is preserved.
// ─────────────────────────────────────────────────────────────────────────────
function CompletionScreen() {
  const router = useRouter();
  const { data: verification } = useVerificationStatus();

  const verificationStatus = verification?.status ?? 'NOT_STARTED';

  const verificationLabel: Record<string, string> = {
    NOT_STARTED: 'Not Submitted',
    PENDING: 'Submitted — Awaiting Review',
    UNDER_REVIEW: 'Under Review',
    APPROVED: 'Approved ✓',
    REJECTED: 'Action Required',
    RESUBMIT: 'Resubmission Requested',
  };

  const statusLabel = verificationLabel[verificationStatus] ?? 'Not Submitted';
  const isUnderReview = verificationStatus === 'UNDER_REVIEW' || verificationStatus === 'PENDING';
  const isApproved = verificationStatus === 'APPROVED';
  const isNotSubmitted = verificationStatus === 'NOT_STARTED';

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

          {/* Profile completion — this screen is only reached after every
              required section, including privacy, was actually saved to the
              backend (see OnboardingWizard.handleNext), so "Complete" is a
              real, not a fabricated, claim. */}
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
  const [showCompletion, setShowCompletion] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    currentStepIndex,
    draftData,
    nextStep,
    prevStep,
    updateDraft,
    markOnboardingComplete,
  } = useOnboardingStore();

  const updateSectionMutation = useUpdateProfileSection();
  // Loads the real backend profile once on mount — this is what makes
  // onboarding resumable/synchronized across devices and sessions, and what
  // proves (not guesses) whether the wizard was already completed before.
  const { data: backendProfile, isLoading: profileLoading } = useMyProfile();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(t);
  }, []);

  // Reconcile local draft/onboarding-status with the backend-authoritative
  // profile. Backend values always win over whatever is in local draft —
  // never the reverse (per the "must never override authoritative backend
  // data" requirement).
  useEffect(() => {
    if (!backendProfile) return;

    updateDraft(extractDraftFromProfile(backendProfile));

    if (hasCompletedOnboardingBackend(backendProfile)) {
      markOnboardingComplete();
      router.replace('/home');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backendProfile]);

  if (!mounted || profileLoading) return null;

  // Already completed per the backend — the effect above is about to
  // redirect; render nothing in the meantime rather than flashing step 1.
  if (backendProfile && hasCompletedOnboardingBackend(backendProfile)) {
    return null;
  }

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

    const section = SECTION_BY_STEP[currentStepConfig.id];
    if (section) {
      setSaveError(null);
      try {
        // Real PATCH /profile/:section — only advance once the backend
        // actually confirms the save. No fake "saved" state before this
        // resolves.
        await updateSectionMutation.mutateAsync({ section, data: data ?? {} });
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : 'Failed to save this section. Please try again.');
        return; // do not advance — the user can retry
      }
    }

    const isLastStep = currentStepIndex === totalSteps - 1;

    if (isLastStep) {
      // Reached only after the privacy section (this step's own backend
      // save, above) succeeded — markOnboardingComplete is now a record of
      // a real event, not a fake delay.
      markOnboardingComplete();
      setShowCompletion(true);
    } else {
      nextStep();
    }
  };

  const handleBack = () => {
    setSaveError(null);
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
      {saveError && (
        <div className="mb-4 p-3 bg-destructive/10 text-destructive text-xs rounded-xl flex items-center gap-2 font-medium">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}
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
            isLoading={updateSectionMutation.isPending}
          />
        </motion.div>
      </AnimatePresence>
    </OnboardingLayout>
  );
}
