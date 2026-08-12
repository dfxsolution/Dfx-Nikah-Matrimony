import React from 'react';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { ChatMessage, TextMessage, VoiceMessage, ImageMessage, SystemMessage } from '../../types';
import { Check, CheckCheck, Clock, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MessageBubbleProps {
  message: ChatMessage;
  isMe: boolean;
}

export function MessageBubble({ message, isMe }: MessageBubbleProps) {
  
  // 1. System Message Renderer
  if (message.type === 'SYSTEM_NOTICE' || message.type === 'INTEREST_ACCEPTED' || message.type === 'INTEREST_DECLINED' || message.type === 'PREMIUM_NOTICE') {
    const sysMsg = message as SystemMessage;
    return (
      <div className="flex justify-center my-6">
        <div className="bg-muted/50 border border-border/50 rounded-full px-4 py-1.5 text-xs text-muted-foreground flex items-center gap-2">
          {sysMsg.type === 'INTEREST_ACCEPTED' && <span className="h-2 w-2 rounded-full bg-emerald-500" />}
          {sysMsg.type === 'INTEREST_DECLINED' && <span className="h-2 w-2 rounded-full bg-destructive" />}
          {sysMsg.type === 'PREMIUM_NOTICE' && <span className="h-2 w-2 rounded-full bg-amber-500" />}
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
        const voiceMsg = message as VoiceMessage;
        // Mock Voice Player UI
        return (
          <div className="flex items-center gap-3 w-48 sm:w-64">
            <Button variant="secondary" size="icon" className={`h-8 w-8 shrink-0 rounded-full ${isMe ? 'bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground' : ''}`}>
              <Play className="h-4 w-4" />
            </Button>
            <div className="flex-1 h-1.5 bg-primary-foreground/20 rounded-full overflow-hidden">
               {/* Mock Waveform / Progress */}
               <div className="h-full bg-current w-1/3 rounded-full" />
            </div>
            <span className="text-[10px] font-medium opacity-80">
              0:{(voiceMsg.durationMs / 1000).toFixed(0).padStart(2, '0')}
            </span>
          </div>
        );

      case 'IMAGE':
        const imgMsg = message as ImageMessage;
        return (
          <div className="space-y-2">
            <div className="relative rounded-xl overflow-hidden bg-black/10 aspect-video">
              <Image src={imgMsg.url} alt="Attachment" fill className="object-cover" />
            </div>
            {imgMsg.caption && <p className="text-sm">{imgMsg.caption}</p>}
          </div>
        );
      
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
