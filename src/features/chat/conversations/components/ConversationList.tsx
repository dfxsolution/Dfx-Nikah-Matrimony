'use client';

import React, { useState } from 'react';
import { useConversations } from '../../hooks/useChatQueries';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, Search, Mic } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

interface ConversationListProps {
  activeId?: string;
  onSelect: (id: string, targetUserId: string) => void;
}

export function ConversationList({ activeId, onSelect }: ConversationListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'online'>('all');
  // `search` is accepted by the backend query but not yet implemented
  // server-side (docs note) — passed through for forward-readiness, while
  // the client-side filter below (which actually works today) stays in place.
  const { data: conversations, isLoading, isError } = useConversations({ limit: 20, search: searchQuery || undefined });

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-10 w-full rounded-full" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-8 text-center text-xs text-destructive font-semibold">
        Failed to load conversations.
      </div>
    );
  }

  // Filter conversations based on query and filter pill
  const filteredConversations = (conversations || []).filter(conv => {
    const partner = conv.partners[0];
    // conv.lastMessage is the backend's flat MessageResponse — content is
    // string|null for every type (not a discriminated union at this layer).
    const messageContent = conv.lastMessage?.type === 'TEXT' ? conv.lastMessage.content ?? '' : '';
    const matchesSearch =
      partner?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      messageContent.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'unread') return conv.unreadCount > 0;
    // "Online" filter kept as a UI-only option but always empty today —
    // isOnline is always false (no presence tracking, see messagingApi.ts).
    if (activeFilter === 'online') return partner?.isOnline;
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-background border-r border-border/50">

      {/* Header & Search */}
      <div className="p-4 border-b border-border/50 shrink-0 space-y-3">
        <h2 className="font-heading font-black text-xl text-foreground">Messages</h2>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="pl-9 bg-[#FCF9F7] border-border/60 focus-visible:ring-1 focus-visible:ring-primary h-9 rounded-full text-xs"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex gap-1.5 pt-1">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
              activeFilter === 'all'
                ? 'bg-primary text-white shadow-xs'
                : 'bg-muted/50 text-muted-foreground hover:text-foreground'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveFilter('unread')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
              activeFilter === 'unread'
                ? 'bg-primary text-white shadow-xs'
                : 'bg-muted/50 text-muted-foreground hover:text-foreground'
            }`}
          >
            Unread
          </button>
          <button
            onClick={() => setActiveFilter('online')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
              activeFilter === 'online'
                ? 'bg-primary text-white shadow-xs'
                : 'bg-muted/50 text-muted-foreground hover:text-foreground'
            }`}
          >
            Online
          </button>
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto divide-y divide-border/20">
        {filteredConversations.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted-foreground space-y-2">
            <p className="font-semibold">No conversations found</p>
            <p className="text-[11px]">Try adjusting your search query or active filter.</p>
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const partner = conv.partners[0];
            const isActive = conv.id === activeId || partner?.id === activeId;
            const isUnread = conv.unreadCount > 0;

            return (
              <div
                key={conv.id}
                onClick={() => onSelect(conv.id, partner.id)}
                className={`flex items-center gap-3 p-4 cursor-pointer transition-all border-l-4 ${
                  isActive
                    ? 'bg-primary/10 border-primary shadow-xs'
                    : 'border-transparent hover:bg-muted/40'
                }`}
              >
                <div className="relative shrink-0">
                  <Avatar className="h-12 w-12 border border-border/50">
                    <AvatarImage src={partner.avatar ?? undefined} />
                    <AvatarFallback>{partner.name[0]}</AvatarFallback>
                  </Avatar>
                  {partner.isOnline && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background shadow-xs" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className={`truncate font-semibold text-sm flex items-center gap-1.5 ${
                      isUnread ? 'font-extrabold text-foreground' : 'text-foreground'
                    }`}>
                      {partner.name}
                      {partner.isVerified && <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />}
                    </h4>
                    <span className="text-[10px] text-muted-foreground shrink-0 ml-2 font-medium">
                      {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className={`truncate text-xs ${isUnread ? 'font-bold text-primary' : 'text-muted-foreground'}`}>
                      {conv.lastMessage?.type === 'VOICE' && <span className="flex items-center gap-1"><Mic className="h-3 w-3 text-primary" /> Voice Note</span>}
                      {conv.lastMessage?.type === 'TEXT' && conv.lastMessage.content}
                      {(conv.lastMessage?.type === 'SYSTEM_NOTICE' || conv.lastMessage?.type === 'INTEREST_ACCEPTED') && conv.lastMessage.content}
                      {!conv.lastMessage && 'Start the conversation'}
                    </p>

                    {isUnread && (
                      <Badge className="h-5 min-w-[20px] px-1.5 flex items-center justify-center bg-primary text-white rounded-full text-[10px] font-extrabold border-0 shrink-0 shadow-xs">
                        {conv.unreadCount}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
