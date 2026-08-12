'use client';

import React from 'react';

export function MatchesLayout({ 
  children,
}: { 
  children: React.ReactNode;
  filtersPanel?: React.ReactNode;
  insightsPanel?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-[1680px] mx-auto p-4 md:p-6 lg:p-8 space-y-6 min-h-screen">
      <main className="w-full">
        {children}
      </main>
    </div>
  );
}
