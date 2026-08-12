'use client';

import React from 'react';
import { useUIStore } from '@/stores/uiStore';

// In the future, import your specific Modals here
// import { ReportUserModal } from '@/features/profile/components/ReportUserModal';

export function ModalProvider() {
  const { activeModal, closeModal } = useUIStore();

  if (!activeModal) return null;

  return (
    <>
      {/* 
        Example: 
        {activeModal === 'reportUser' && <ReportUserModal data={modalData} onClose={closeModal} />}
      */}
      {/* Fallback until modals are built */}
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-card p-6 rounded-premium shadow-lg max-w-sm w-full">
          <h2 className="text-xl font-bold mb-4">Modal: {activeModal}</h2>
          <button 
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md w-full"
            onClick={closeModal}
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}
