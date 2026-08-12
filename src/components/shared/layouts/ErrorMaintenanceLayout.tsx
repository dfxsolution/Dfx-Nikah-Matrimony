'use client';

import React from 'react';

export function ErrorMaintenanceLayout({ 
  children,
  illustration 
}: { 
  children: React.ReactNode;
  illustration?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg text-center space-y-6">
        {illustration && (
          <div className="flex justify-center mb-8">
            {illustration}
          </div>
        )}
        <div className="bg-card rounded-premium shadow-lg border border-border/50 p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
