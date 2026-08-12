'use client';

import React from 'react';

export function ProfileLayout({ 
  header,
  children 
}: { 
  header?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Profile Hero Header */}
      {header && (
        <div className="w-full bg-card border-b border-border shadow-sm">
          {header}
        </div>
      )}
      {/* Profile Content */}
      <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full space-y-8">
        {children}
      </main>
    </div>
  );
}
