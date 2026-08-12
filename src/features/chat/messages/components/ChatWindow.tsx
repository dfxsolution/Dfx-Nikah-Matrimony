import React, { useEffect, useRef } from 'react';
import { useMessages } from '../../hooks/useChatQueries';
import { MessageBubble } from './MessageBubble';
import { MessageComposer } from './MessageComposer';
import { Loader2 } from 'lucide-react';

interface ChatWindowProps {
  conversationId: string;
  targetUserId: string; // Used for permissions checking in Composer
}

export function ChatWindow({ conversationId, targetUserId }: ChatWindowProps) {
  const { data: messages, isLoading } = useMessages(conversationId);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages (Basic MVP logic)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/50">
      
      {/* Messages Feed (Reverse Scroll Architecture) */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-2 flex flex-col"
      >
        {/* Placeholder for "Load previous messages" spinner */}
        
        {messages?.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">👋</span>
            </div>
            <h3 className="text-lg font-heading font-semibold">Start the conversation</h3>
            <p className="text-muted-foreground text-sm mt-1 max-w-sm">
              Send a polite message to introduce yourself. Respectful communication is highly valued.
            </p>
          </div>
        ) : (
          messages?.map((msg) => (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              isMe={msg.senderId === 'me'} 
            />
          ))
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0">
        <MessageComposer conversationId={conversationId} targetUserId={targetUserId} />
      </div>
    </div>
  );
}
