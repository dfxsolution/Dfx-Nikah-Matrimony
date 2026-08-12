'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/AuthProvider';
import { DashboardLayout } from '@/components/shared/layouts/DashboardLayout';
import { HomePage as AuthenticatedHomePage } from '@/features/dashboard/components/HomePage';
import { useOnboardingStore } from '@/features/onboarding/store/useOnboardingStore';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const onboardingStatus = useOnboardingStore((state) => state.onboardingStatus);
  const pathname = usePathname();
  const router = useRouter();

  // 1. While authentication state is resolving during initial load / mount,
  // render a subtle loading indicator instead of prematurely rendering the public landing page.
  // This eliminates the visual route flash for authenticated users.
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcf9f8] font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground font-semibold">Loading DFX Nikah...</p>
        </div>
      </div>
    );
  }

  // 2. When a valid authenticated session exists:
  if (isAuthenticated) {
    // If onboarding is incomplete, send user to /onboarding
    if (onboardingStatus !== 'COMPLETED') {
      if (typeof window !== 'undefined' && pathname !== '/onboarding') {
        router.replace('/onboarding');
      }
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#fcf9f8] font-sans">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <p className="text-xs text-muted-foreground font-semibold">Continuing profile setup...</p>
          </div>
        </div>
      );
    }

    // On root route "/", render the Authenticated Home Page inside DashboardLayout.
    // The browser URL remains "/" without any client-side redirect to /home.
    if (pathname === '/') {
      return (
        <DashboardLayout>
          <AuthenticatedHomePage />
        </DashboardLayout>
      );
    }

    // On marketing subpages (e.g. /success-stories, /pricing, /about), render inside DashboardLayout shell
    return <DashboardLayout>{children}</DashboardLayout>;
  }

  // 3. When NO authenticated session exists (logged-out guest):
  // Render the public marketing page with public header & footer. URL remains "/"
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans antialiased">
      {/* Premium Centered Header Shell */}
      <header className="sticky top-0 z-50 w-full border-b border-border/30 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
        <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10 flex h-20 items-center justify-between relative">
          
          {/* Logo Far Left */}
          <Link href="/" className="font-heading font-bold text-2xl text-primary tracking-tight shrink-0 flex items-center">
            DFX Nikah
          </Link>

          {/* Centered Navigation Items Group */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-10 text-sm font-semibold absolute left-1/2 -translate-x-1/2">
            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
              Home
            </Link>
            <Link href="/how-it-works" className="text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
              How It Works
            </Link>
            <Link href="/success-stories" className="text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
              Success Stories
            </Link>
            <Link href="/pricing" className="text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
            <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors">
              About
            </Link>
          </nav>

          {/* Action Buttons Far Right */}
          <div className="flex items-center gap-3 md:gap-4 shrink-0">
            <Link href="/auth/login">
              <Button variant="ghost" className="text-sm font-semibold text-foreground hover:text-primary hover:bg-muted/50 rounded-full px-5 h-10">
                Login
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-primary hover:bg-primary/95 text-white font-semibold text-sm rounded-full px-6 h-10 shadow-sm transition-all hover:scale-102 active:scale-98">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Shared Footer Container */}
      <footer className="border-t border-border/40 py-8 bg-card">
        <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} DFX Nikah. All rights reserved.</p>
          <div className="flex gap-6 font-medium">
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            <Link href="/trust-and-safety" className="hover:text-foreground transition-colors">Safety</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
