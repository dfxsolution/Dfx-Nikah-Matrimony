'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { PermissionEngine } from '@/lib/permissions/permissionEngine';
import { ShieldCheck } from 'lucide-react';

/**
 * AdminAuthGuard
 *
 * Gates access to /admin/*. The ONLY source of truth for authentication and
 * scope is AuthProvider's backend-verified session (GET /auth/session,
 * checked once on app load — see AuthProvider.tsx). This guard never creates,
 * fabricates, or persists a session of its own. If no valid, backend-confirmed
 * ADMIN or SUPER_ADMIN session exists, it redirects to /admin/login — it does
 * not render the protected content.
 */
export function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();

  const primaryRole = user?.roles.includes('SUPER_ADMIN')
    ? 'SUPER_ADMIN'
    : user?.roles.includes('ADMIN')
      ? 'ADMIN'
      : undefined;

  const authorized = isAuthenticated && !!user && PermissionEngine.canAccessAdmin(primaryRole);

  useEffect(() => {
    if (isLoading) return;
    if (!authorized) {
      router.replace('/admin/login');
    }
  }, [isLoading, authorized, router]);

  if (isLoading) {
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

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}
