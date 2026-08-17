'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Smile, Send, AlertTriangle, ShieldCheck, Lock } from 'lucide-react';
import { useSendMessage } from '../../hooks/useChatQueries';
import { useRelationshipStatus } from '@/features/interests/hooks/useRelationship';
import { ApiRequestError } from '@/lib/api/httpClient';
import { ChatModerationService } from '@/features/chat/services/chatModerationService';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';

interface MessageComposerProps {
  conversationId: string;
  targetUserId: string;
}

export function MessageComposer({ conversationId, targetUserId }: MessageComposerProps) {
  const { data: relationship, isLoading: isRelLoading } = useRelationshipStatus(targetUserId);
  const sendMessageMutation = useSendMessage(conversationId);

  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);

  const emojis = ['😊', '❤️', '🤲', '💍', '🌸', '👍', '✨', '☕', '🕌', '💐'];

  const handleSendText = async (e: React.FormEvent) => {
    e.preventDefault();
    const messageContent = text.trim();
    if (!messageContent || sendMessageMutation.isPending) return;

    // Client-side pre-check only — a fast UX nicety, NOT the security
    // boundary. The backend runs its own moderation (messaging.moderation.ts)
    // and is the actual enforcement; a 400 from that is handled below too.
    const moderation = ChatModerationService.validateMessage(messageContent);
    if (!moderation.isValid) {
      setModerationWarning(moderation.warningReason || 'Sharing external contact details is restricted.');
      return;
    }

    try {
      await sendMessageMutation.mutateAsync({ type: 'TEXT', content: messageContent });
      setText('');
      setShowEmojiPicker(false);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setModerationWarning(err.message);
      }
    }
  };

  const addEmoji = (emoji: string) => {
    setText(prev => prev + emoji);
  };

  // Permission Gating UI
  if (isRelLoading) {
    return <div className="p-4 border-t border-border/50 animate-pulse bg-muted h-16" />;
  }

  if (relationship?.status === 'NO_INTEREST' || relationship?.status === 'INTEREST_SENT') {
    return (
      <div className="p-4 border-t border-border/50 bg-muted/30">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground p-3 rounded-2xl bg-background border border-border/50">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
          {relationship.status === 'NO_INTEREST' 
            ? "You must send an interest to start messaging." 
            : "Waiting for them to accept your interest."}
        </div>
      </div>
    );
  }

  if (relationship?.status === 'BLOCKED') {
    return (
      <div className="p-4 border-t border-border/50 bg-destructive/5 text-destructive text-center text-xs font-semibold">
        You cannot reply to this conversation.
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Emoji Picker Popover */}
      {showEmojiPicker && (
        <div className="absolute bottom-16 left-4 z-30 bg-white border border-border/40 shadow-xl rounded-2xl p-3 flex gap-2 flex-wrap max-w-xs animate-in fade-in slide-in-from-bottom-2">
          {emojis.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => addEmoji(e)}
              className="text-xl hover:scale-125 transition-transform p-1.5 rounded-lg hover:bg-muted"
            >
              {e}
            </button>
          ))}
        </div>
      )}

      {/* Matrimonial Privacy & Security Banner */}
      <div className="px-4 py-1.5 bg-[#FCF9F7] border-t border-border/30 flex items-center justify-between text-[10px] font-bold text-muted-foreground select-none">
        <div className="flex items-center gap-1.5 text-emerald-700">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          <span>DFX Matrimonial Chat — Attachments & contact sharing disabled for safety</span>
        </div>
        <span className="hidden sm:inline text-muted-foreground/60">Respectful Communication</span>
      </div>

      <form onSubmit={handleSendText} className="p-3 bg-background flex items-center gap-2">
        <div className="flex-1 relative bg-[#FCF9F7] rounded-2xl border border-border/60 focus-within:border-primary/50 focus-within:bg-background transition-colors">
          <Input 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a respectful message..."
            className="border-0 bg-transparent shadow-none focus-visible:ring-0 h-11 px-4 text-xs pr-10"
          />
          <Button 
            type="button" 
            variant="ghost" 
            size="icon" 
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="absolute right-1 top-1 text-muted-foreground hover:text-primary h-9 w-9 rounded-full"
          >
            <Smile className="h-5 w-5" />
          </Button>
        </div>

        <Button 
          type="submit" 
          disabled={!text.trim() || sendMessageMutation.isPending} 
          className="rounded-full h-11 w-11 shrink-0 bg-primary hover:bg-primary/90 text-white shadow-md"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>

      {/* Respectful Moderation Warning Dialog */}
      <Dialog open={!!moderationWarning} onOpenChange={() => setModerationWarning(null)}>
        <DialogContent className="max-w-md rounded-[32px] p-6 bg-white border border-amber-500/20 shadow-2xl">
          <DialogHeader className="text-center space-y-3">
            <div className="mx-auto h-12 w-12 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Lock className="h-6 w-6" />
            </div>
            <DialogTitle className="font-heading font-black text-xl text-foreground">
              Privacy & Moderation Protection
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
              For your privacy and safety, personal contact information can only be exchanged according to DFX Nikah&apos;s communication guidelines.
            </DialogDescription>
          </DialogHeader>

          <div className="bg-[#FCF9F7] p-4 rounded-2xl border border-amber-500/15 text-xs font-semibold text-foreground space-y-1 my-2">
            <span className="text-[10px] font-extrabold text-amber-700 uppercase tracking-wider block">Security Rule Triggered:</span>
            <p className="text-muted-foreground">{moderationWarning}</p>
          </div>

          <DialogFooter className="pt-2">
            <Button 
              onClick={() => setModerationWarning(null)} 
              className="w-full bg-primary text-white font-bold text-xs rounded-full h-10"
            >
              I Understand & Agree
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
