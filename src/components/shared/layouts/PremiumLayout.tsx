'use client';

import React from 'react';

export function PremiumLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-5xl">
        {children}
      </div>
    </div>
  );
}
