'use client';

import React from 'react';

export function SettingsLayout({ 
  sidebar,
  children 
}: { 
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col md:flex-row gap-8 p-4 md:p-8 max-w-6xl mx-auto">
      <aside className="w-full md:w-64 shrink-0">
        <div className="sticky top-20">
          {sidebar}
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <div className="bg-card rounded-premium shadow-sm border border-border p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
