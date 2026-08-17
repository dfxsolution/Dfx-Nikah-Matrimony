import React, { useState, useRef } from 'react';
import { ChatMessage, TextMessage, VoiceMessage, SystemMessage } from '../../types';
import { useVoicePlaybackUrl } from '../../hooks/useChatQueries';
import { Check, CheckCheck, Clock, Play, Pause, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MessageBubbleProps {
  message: ChatMessage;
  isMe: boolean;
}

export function MessageBubble({ message, isMe }: MessageBubbleProps) {

  // 1. System Message Renderer
  if (message.type === 'SYSTEM_NOTICE' || message.type === 'INTEREST_ACCEPTED') {
    const sysMsg = message as SystemMessage;
    return (
      <div className="flex justify-center my-6">
        <div className="bg-muted/50 border border-border/50 rounded-full px-4 py-1.5 text-xs text-muted-foreground flex items-center gap-2">
          {sysMsg.type === 'INTEREST_ACCEPTED' && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
          {sysMsg.content}
        </div>
      </div>
    );
  }

  // 2. Base Bubble Wrapper
  const renderStatus = () => {
    if (!isMe) return null;
    switch (message.status) {
      case 'SENDING': return <Clock className="h-3 w-3 text-muted-foreground ml-1" />;
      case 'SENT': return <Check className="h-3 w-3 text-muted-foreground ml-1" />;
      case 'DELIVERED': return <CheckCheck className="h-3 w-3 text-muted-foreground ml-1" />;
      case 'READ': return <CheckCheck className="h-3 w-3 text-primary ml-1" />;
      case 'FAILED': return <span className="text-[10px] text-destructive ml-1">Failed</span>;
      default: return null;
    }
  };

  const bubbleClasses = `
    max-w-[75%] px-4 py-2.5 rounded-2xl relative group
    ${isMe
      ? 'bg-primary text-primary-foreground rounded-br-sm'
      : 'bg-muted border border-border/50 text-foreground rounded-bl-sm'}
  `;

  // 3. Polymorphic Content Renderer
  const renderContent = () => {
    switch (message.type) {
      case 'TEXT':
        return <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{(message as TextMessage).content}</p>;

      case 'VOICE':
        return <VoicePlayer message={message as VoiceMessage} isMe={isMe} />;

      default:
        return <p className="text-sm italic opacity-50">Unsupported message type</p>;
    }
  };

  return (
    <div className={`flex w-full mb-4 ${isMe ? 'justify-end' : 'justify-start'}`}>
      <div className={bubbleClasses}>
        {renderContent()}
        <div className={`flex items-center justify-end gap-1 mt-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
          <span className="text-[10px]">
            {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {renderStatus()}
        </div>
      </div>
    </div>
  );
}

/**
 * Voice playback: `message.url` is the storage key returned by
 * POST /messages/:conversationId/voice-upload-url, NOT a directly-playable
 * URL — a short-lived signed playback URL must be fetched on demand via
 * GET /messages/:id/voice-url before playing (participant-only, backend
 * contract). Fetched lazily on first Play tap, not on render, since the
 * bubble may never be played.
 */
function VoicePlayer({ message, isMe }: { message: VoiceMessage; isMe: boolean }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const getPlaybackUrl = useVoicePlaybackUrl();

  const handleTogglePlay = async () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }

    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      return;
    }

    try {
      const result = await getPlaybackUrl.mutateAsync(message.id);
      const audio = new Audio(result.url);
      audio.onended = () => setIsPlaying(false);
      audioRef.current = audio;
      await audio.play();
      setIsPlaying(true);
    } catch {
      // Signed URL fetch failed (e.g. no longer a participant) — stay in
      // the unplayed state rather than pretending playback started.
    }
  };

  return (
    <div className="flex items-center gap-3 w-48 sm:w-64">
      <Button
        variant="secondary"
        size="icon"
        onClick={handleTogglePlay}
        disabled={getPlaybackUrl.isPending}
        className={`h-8 w-8 shrink-0 rounded-full ${isMe ? 'bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground' : ''}`}
      >
        {getPlaybackUrl.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </Button>
      <div className="flex-1 h-1.5 bg-primary-foreground/20 rounded-full overflow-hidden">
        <div className="h-full bg-current w-1/3 rounded-full" />
      </div>
      <span className="text-[10px] font-medium opacity-80">
        0:{(message.durationMs / 1000).toFixed(0).padStart(2, '0')}
      </span>
    </div>
  );
}
