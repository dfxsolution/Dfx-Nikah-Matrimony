'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface OnboardingLayoutProps {
  children: React.ReactNode;
  /** 0-based step index — used to compute progress bar fill */
  currentStepIndex: number;
  /** Total number of steps in the wizard */
  totalSteps: number;
  /** Human-readable title for the current step */
  title: string;
  subtitle?: string;
  onBack?: () => void;
  canSkip?: boolean;
  onSkip?: () => void;
}

export function OnboardingLayout({
  children,
  currentStepIndex,
  totalSteps,
  title,
  subtitle,
  onBack,
  canSkip,
  onSkip,
}: OnboardingLayoutProps) {
  // Progress: 0 on step 0, 100 on last step
  const progressPercent = totalSteps > 1
    ? Math.round((currentStepIndex / (totalSteps - 1)) * 100)
    : 100;

  // Human-readable step label — skip "Step 0 of N" by treating welcome as pre-step
  const isWelcomeStep = currentStepIndex === 0;
  const stepLabel = isWelcomeStep
    ? null
    : `Step ${currentStepIndex} of ${totalSteps - 1}`;

  return (
    <div className="min-h-screen bg-[#FAF7F5] flex flex-col font-sans antialiased">
      {/* ── Onboarding Top Bar ── */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-white/95 backdrop-blur-md shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 flex h-16 items-center gap-4">
          {/* Back button */}
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 rounded-full hover:bg-muted/60 text-muted-foreground"
            onClick={onBack}
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          {/* Progress bar + step label */}
          <div className="flex-1 min-w-0">
            {/* Step label */}
            {stepLabel && (
              <p className="text-[11px] font-semibold text-muted-foreground tracking-wide mb-1.5">
                {stepLabel}
              </p>
            )}
            {/* Progress track */}
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Skip button — only for optional steps */}
          {canSkip ? (
            <Button
              variant="ghost"
              onClick={onSkip}
              className="shrink-0 text-xs font-semibold text-muted-foreground hover:text-foreground rounded-full px-4 h-8"
            >
              Skip
            </Button>
          ) : (
            <div className="w-16 shrink-0" /> // spacer for balance
          )}
        </div>
      </header>

      {/* ── Main Wizard Content ── */}
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-10 sm:py-14">
        <div className="w-full max-w-xl">
          {/* DFX Nikah Logo — visible on welcome step and always subtly present */}
          {isWelcomeStep && (
            <div className="text-center mb-8">
              <Link href="/" className="inline-block font-heading font-bold text-2xl text-primary tracking-tight">
                DFX Nikah
              </Link>
              <p className="text-xs text-muted-foreground mt-1">Premium Islamic Matrimonial Platform</p>
            </div>
          )}

          {/* Step heading */}
          <div className="text-center mb-8">
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-foreground tracking-tight mb-2">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
                {subtitle}
              </p>
            )}
          </div>

          {/* Step card */}
          <div className="bg-white rounded-2xl shadow-sm border border-border/50 p-6 sm:p-8">
            {children}
          </div>
        </div>
      </main>

      {/* ── Minimal Footer ── */}
      <footer className="py-6 text-center">
        <p className="text-[11px] text-muted-foreground/60">
          © {new Date().getFullYear()} DFX Nikah · 
          <Link href="/privacy" className="ml-1 hover:text-muted-foreground transition-colors">Privacy</Link>
          {' · '}
          <Link href="/terms" className="hover:text-muted-foreground transition-colors">Terms</Link>
        </p>
      </footer>
    </div>
  );
}
