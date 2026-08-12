'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSuperAdminAuthStore } from '@/stores/auth/superAdminAuth.store';
import { PermissionEngine } from '@/lib/permissions/permissionEngine';
import { Crown } from 'lucide-react';

export function SuperAdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, initializeSession } = useSuperAdminAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      await initializeSession();
      if (!isMounted) return;

      const currentSession = useSuperAdminAuthStore.getState().session;
      const currentUser = useSuperAdminAuthStore.getState().user;

      if (!currentSession || !currentUser || currentUser.role !== 'SUPER_ADMIN') {
        router.replace('/super-admin/login');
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
          <Crown className="h-10 w-10 text-amber-500 animate-bounce" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono">
            Validating Super Admin Platform Security...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || !PermissionEngine.canAccessSuperAdmin(user.role)) {
    return null;
  }

  return <>{children}</>;
}
