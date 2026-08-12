'use client';

import React from 'react';
import { useUIStore } from '@/stores/uiStore';

// In the future, import your specific Drawers here
// import { ProfilePreviewDrawer } from '@/features/profile/components/ProfilePreviewDrawer';

export function DrawerProvider() {
  const { activeDrawer, closeDrawer } = useUIStore();

  if (!activeDrawer) return null;

  return (
    <>
      {/* 
        Example: 
        {activeDrawer === 'profilePreview' && <ProfilePreviewDrawer data={drawerData} onClose={closeDrawer} />}
      */}
      {/* Fallback until drawers are built */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-card shadow-2xl border-l border-border transform transition-transform duration-300 ease-in-out">
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Drawer: {activeDrawer}</h2>
            <button onClick={closeDrawer} className="text-muted-foreground hover:text-foreground">
              Close
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <p className="text-muted-foreground">Drawer content will go here.</p>
          </div>
        </div>
      </div>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
        onClick={closeDrawer}
      />
    </>
  );
}
