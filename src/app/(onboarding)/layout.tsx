import { OnboardingRouteGuard } from '@/components/shared/guards/OnboardingRouteGuard';

/**
 * (onboarding) route group layout
 *
 * This layout wraps ONLY /onboarding — it does NOT inherit DashboardLayout.
 * There is NO sidebar, NO top dashboard navigation, NO premium button.
 *
 * The OnboardingRouteGuard handles:
 * - Unauthenticated access → redirect /auth/login
 * - Already-completed onboarding → redirect /home
 * - Active session → render onboarding wizard
 */
export default function OnboardingRouteGroupLayout({ children }: { children: React.ReactNode }) {
  return <OnboardingRouteGuard>{children}</OnboardingRouteGuard>;
}
