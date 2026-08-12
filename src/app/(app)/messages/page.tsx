import React, { Suspense } from 'react';
import { ChatLayout } from '@/features/chat/components/layout/ChatLayout';
import { Metadata } from 'next';
import { Skeleton } from '@/components/ui/skeleton';

export const metadata: Metadata = {
  title: 'Messages | DFX Nikah',
  description: 'Your conversations and matches.',
};

function ChatLoadingFallback() {
  return (
    <div className="h-[calc(100vh-4rem)] w-full flex items-center justify-center bg-background rounded-xl border border-border/50 p-8 space-y-4">
      <Skeleton className="h-12 w-12 rounded-full" />
      <Skeleton className="h-4 w-48 rounded" />
    </div>
  );
}

export default function MessagesPage() {
  return (
    <div className="py-2 h-[calc(100vh-10rem)]">
      <Suspense fallback={<ChatLoadingFallback />}>
        <ChatLayout />
      </Suspense>
    </div>
  );
}
