'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { adminNavigation, NavItem } from '@/config/navigation';
import { cn } from '@/lib/utils';
import { ShieldCheck, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/stores/uiStore';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { openDrawer } = useUIStore();

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-background">
      {/* Mobile Admin Header */}
      <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-x-4 border-b border-border bg-card px-4 shadow-sm md:hidden">
        <Button variant="ghost" size="icon" onClick={() => openDrawer('mobileMenu')}>
          <Menu className="h-5 w-5" />
        </Button>
        <div className="flex items-center font-heading font-bold text-lg text-primary">
          <ShieldCheck className="h-5 w-5 mr-2" /> DFX Admin
        </div>
      </header>

      {/* Desktop Admin Sidebar (Denser than main dashboard) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-50 border-r border-border bg-card">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center px-4 mb-6 text-primary font-bold text-xl font-heading">
            <ShieldCheck className="h-6 w-6 mr-2" /> DFX Admin
          </div>
          <nav className="mt-2 flex-1 px-3 space-y-1 bg-card">
            {adminNavigation.map((item: NavItem) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className={cn(
                    isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    'group flex items-center px-3 py-2 text-sm font-medium rounded-md'
                  )}
                >
                  <item.icon className="mr-3 flex-shrink-0 h-4 w-4" aria-hidden="true" />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <main className="flex-1 md:pl-64">
        <div className="p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
