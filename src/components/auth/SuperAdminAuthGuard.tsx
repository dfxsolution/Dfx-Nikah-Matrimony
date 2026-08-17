'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { PermissionEngine } from '@/lib/permissions/permissionEngine';
import { Crown } from 'lucide-react';

/**
 * SuperAdminAuthGuard
 *
 * Gates access to /super-admin/*. The ONLY source of truth for authentication
 * and scope is AuthProvider's backend-verified session (GET /auth/session,
 * checked once on app load — see AuthProvider.tsx). This guard never creates,
 * fabricates, or persists a session of its own. If no valid, backend-confirmed
 * SUPER_ADMIN session exists, it redirects to /super-admin/login — it does not
 * render the protected content.
 */
export function SuperAdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();

  const primaryRole = user?.roles.includes('SUPER_ADMIN') ? 'SUPER_ADMIN' : undefined;
  const authorized = isAuthenticated && !!user && PermissionEngine.canAccessSuperAdmin(primaryRole);

  useEffect(() => {
    if (isLoading) return;
    if (!authorized) {
      router.replace('/super-admin/login');
    }
  }, [isLoading, authorized, router]);

  if (isLoading) {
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

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}
