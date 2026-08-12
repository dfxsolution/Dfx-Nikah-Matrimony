'use client';

import React from 'react';

export function ChatLayout({ 
  conversationList,
  activeChat 
}: { 
  conversationList: React.ReactNode;
  activeChat: React.ReactNode;
}) {
  return (
    <div className="flex h-[calc(100vh-4rem)] md:h-[calc(100vh-2rem)] mt-0 md:mt-4 bg-card rounded-none md:rounded-premium border-0 md:border border-border overflow-hidden shadow-sm">
      {/* Left Pane - Conversation List */}
      <div className="w-full md:w-80 lg:w-96 border-r border-border flex flex-col h-full shrink-0">
        {conversationList}
      </div>

      {/* Right Pane - Active Chat */}
      <div className="hidden md:flex flex-1 flex-col h-full bg-background/50">
        {activeChat}
      </div>
    </div>
  );
}
