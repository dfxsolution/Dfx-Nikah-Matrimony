'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/AuthProvider';
import { useOnboardingStore } from '@/features/onboarding/store/useOnboardingStore';

/**
 * OnboardingRouteGuard
 *
 * Auth rules for the /onboarding route group:
 * 1. Unauthenticated users → redirect to /auth/login
 * 2. Authenticated users whose onboarding is already COMPLETED → redirect to /home
 *    (prevents accidentally restarting and overwriting a completed profile)
 * 3. Authenticated users with IN_PROGRESS or NOT_STARTED → show onboarding
 *
 * NOTE: Authentication session is NEVER cleared here. The user remains logged
 * in throughout the entire onboarding experience.
 *
 * FUTURE: When backend APIs are available, replace the `onboardingStatus`
 * check with a real profile/onboarding status API call.
 */
export function OnboardingRouteGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const onboardingStatus = useOnboardingStore((state) => state.onboardingStatus);

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      // Not logged in — send to login, with callbackUrl back to onboarding
      router.replace('/auth/login?callbackUrl=/onboarding');
      return;
    }

    if (onboardingStatus === 'COMPLETED') {
      // Already completed onboarding — send to dashboard, don't re-run wizard
      router.replace('/home');
    }
  }, [isAuthenticated, isLoading, onboardingStatus, router]);

  // Show nothing while loading auth or during redirects
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground font-medium">Loading…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || onboardingStatus === 'COMPLETED') {
    return null; // Redirecting — render nothing
  }

  return <>{children}</>;
}
