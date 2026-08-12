'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMemberAuthStore } from '@/stores/auth/memberAuth.store';
import { Heart } from 'lucide-react';

export function MemberAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, initializeSession } = useMemberAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      await initializeSession();
      if (!isMounted) return;

      const currentSession = useMemberAuthStore.getState().session;
      const currentUser = useMemberAuthStore.getState().user;

      if (!currentSession || !currentUser) {
        router.replace('/auth/login');
      } else {
        setIsChecking(false);
      }
    }

    checkAuth();
    return () => {
      isMounted = false;
    };
  }, [initializeSession, router]);

  if (isLoading || isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-sans">
        <div className="flex flex-col items-center gap-3">
          <Heart className="h-10 w-10 text-rose-500 animate-bounce" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono">
            Validating Member Authentication...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return <>{children}</>;
}
