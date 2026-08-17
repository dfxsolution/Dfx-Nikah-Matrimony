'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { superAdminNavigation, NavItem } from '@/config/navigation';
import { cn } from '@/lib/utils';
import { Crown, Menu, X, ChevronRight, LogOut, ExternalLink, ArrowRightLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/AuthProvider';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { CommandSearch } from '@/components/admin/CommandSearch';
import { AdminNotificationCenter } from '@/components/admin/AdminNotificationCenter';
import { SuperAdminAuthGuard } from '@/components/auth/SuperAdminAuthGuard';

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    // logout() calls POST /auth/logout (real backend session revocation)
    // and already redirects to /auth/login; explicitly land on
    // /super-admin/login afterwards since this is that portal's own login page.
    await logout();
    router.replace('/super-admin/login');
  };

  // If viewing super admin login, render cleanly without sidebar or guard
  if (pathname === '/super-admin/login') {
    return <>{children}</>;
  }

  return (
    <SuperAdminAuthGuard>
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 md:px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <Link href="/super-admin/dashboard" className="flex items-center font-heading font-bold text-lg text-amber-600 dark:text-amber-400">
              <Crown className="h-5 w-5 mr-2 text-amber-500" />
              <span>DFX Super Admin</span>
            </Link>
          </div>

          {/* Header Search, Notification & Theme Tools */}
          <div className="flex items-center gap-3">
            <CommandSearch />
            <AdminNotificationCenter />
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-1">
          {/* Sidebar */}
          <aside
            className={cn(
              'fixed inset-y-0 left-0 z-40 w-64 transform bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-200 ease-in-out md:static md:translate-x-0 flex flex-col shadow-sm',
              mobileOpen ? 'translate-x-0' : '-translate-x-full'
            )}
          >
            {/* Brand Header */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Platform Engineering</span>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">White Label & Governance</p>
            </div>

            {/* Platform Navigation Links */}
            <nav className="flex-1 overflow-y-auto p-3 space-y-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
              {superAdminNavigation.map((item: NavItem) => {
                const isActive = pathname === item.href || (item.href !== '/super-admin/dashboard' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'group flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors',
                      isActive
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-semibold border border-amber-200 dark:border-amber-800'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                    )}
                  >
                    <div className="flex items-center min-w-0">
                      <item.icon
                        className={cn(
                          'mr-2.5 h-4 w-4 shrink-0 transition-colors',
                          isActive ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
                        )}
                      />
                      <span className="truncate">{item.title}</span>
                    </div>
                    {isActive && <ChevronRight className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />}
                  </Link>
                );
              })}
            </nav>

            {/* Super Admin User Footer */}
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="truncate">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate">{user?.name || 'Platform Administrator'}</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono font-bold">SUPER_ADMIN</span>
                </div>
                <Button size="icon" variant="ghost" onClick={handleLogout} className="h-7 w-7 text-slate-400 hover:text-rose-500" title="Logout">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500">
                <Link href="/admin/dashboard" className="flex items-center hover:text-amber-600 transition-colors">
                  <ArrowRightLeft className="h-3 w-3 mr-1" /> Admin Ops
                </Link>
                <Link href="/home" target="_blank" className="flex items-center hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                  Storefront <ExternalLink className="h-3 w-3 ml-1" />
                </Link>
              </div>
            </div>
          </aside>

          {/* Content Area */}
          <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </SuperAdminAuthGuard>
  );
}
