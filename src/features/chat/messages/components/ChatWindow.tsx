import React, { useEffect, useRef } from 'react';
import { useMessages, flattenMessagePages } from '../../hooks/useChatQueries';
import { useAuth } from '@/providers/AuthProvider';
import { MessageBubble } from './MessageBubble';
import { MessageComposer } from './MessageComposer';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface ChatWindowProps {
  conversationId: string;
  targetUserId: string; // Used for permissions checking in Composer
}

export function ChatWindow({ conversationId, targetUserId }: ChatWindowProps) {
  const { user } = useAuth();
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useMessages(conversationId);
  const messages = flattenMessagePages(data?.pages);
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevLengthRef = useRef(0);

  // Auto-scroll to bottom only when NEW messages arrive at the bottom (not
  // when an older page is prepended via "Load earlier messages").
  useEffect(() => {
    if (scrollRef.current && messages.length > prevLengthRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    prevLengthRef.current = messages.length;
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex-1 flex items-center justify-center text-center px-4">
        <p className="text-sm text-destructive font-medium">Failed to load messages. Please try again.</p>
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
        {hasNextPage && (
          <div className="flex justify-center pb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="text-xs font-semibold text-muted-foreground rounded-full"
            >
              {isFetchingNextPage ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : null}
              Load earlier messages
            </Button>
          </div>
        )}

        {messages.length === 0 ? (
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
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isMe={!!user && msg.senderId === user.id}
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
