'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuthStore } from '@/stores/auth/adminAuth.store';
import { PermissionEngine } from '@/lib/permissions/permissionEngine';
import { ShieldCheck } from 'lucide-react';

export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, initializeSession } = useAdminAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      await initializeSession();
      if (!isMounted) return;

      const currentSession = useAdminAuthStore.getState().session;
      const currentUser = useAdminAuthStore.getState().user;

      if (!currentSession || !currentUser || (currentUser.role !== 'ADMIN' && currentUser.role !== 'SUPER_ADMIN')) {
        router.replace('/admin/login');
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
          <ShieldCheck className="h-10 w-10 text-purple-600 dark:text-purple-400 animate-bounce" />
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono">
            Validating Admin Security Authorization...
          </span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || !PermissionEngine.canAccessAdmin(user.role)) {
    return null;
  }

  return <>{children}</>;
}
