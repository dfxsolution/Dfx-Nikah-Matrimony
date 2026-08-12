import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Heart, CheckCircle2, MessageCircle, Clock, Ban, Loader2 } from 'lucide-react';
import { useInterestStore } from '@/stores/interest.store';
import { useMatchActions } from '@/hooks/useMatchActions';
import { useUIStore } from '@/stores/ui.store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface InterestButtonProps {
  profileId: string;
  profileName?: string;
  variant?: 'default' | 'compact' | 'full';
  className?: string;
}

export function InterestButton({
  profileId,
  profileName = 'Profile',
  variant = 'default',
  className,
}: InterestButtonProps) {
  const router = useRouter();
  const [isSending, setIsSending] = useState(false);
  const addToast = useUIStore((state) => state.addToast);
  
  const interestStatus = useInterestStore((state) => state.getInterestStatus(profileId));
  const sendInterestStore = useInterestStore((state) => state.sendInterest);
  const acceptInterestStore = useInterestStore((state) => state.acceptInterest);
  
  const { handleSendInterest: triggerSendInterestAction } = useMatchActions(profileId);

  const handleSendInterest = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSending || interestStatus === 'PENDING_SENT') return;

    setIsSending(true);
    try {
      await triggerSendInterestAction(profileId, profileName);
      sendInterestStore(profileId);
    } catch {
      addToast('Failed to send interest.', 'error');
    } finally {
      setIsSending(false);
    }
  };

  const handleAcceptInterest = (e: React.MouseEvent) => {
    e.stopPropagation();
    acceptInterestStore(profileId);
    addToast(`Accepted interest from ${profileName}! Chat is unlocked.`, 'success');
  };

  const handleOpenChat = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push('/messages');
  };

  if (interestStatus === 'ACCEPTED') {
    return (
      <Button
        onClick={handleOpenChat}
        className={cn(
          "bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-full gap-1.5 shadow-sm transition-all",
          variant === 'compact' ? "h-8 px-3" : "h-9 px-4",
          className
        )}
      >
        <MessageCircle className="h-3.5 w-3.5" />
        {variant === 'compact' ? 'Chat' : 'Message'}
      </Button>
    );
  }

  if (interestStatus === 'PENDING_SENT') {
    return (
      <Button
        disabled
        aria-disabled="true"
        className={cn(
          "bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold text-xs rounded-full gap-1.5 cursor-not-allowed select-none",
          variant === 'compact' ? "h-8 px-3" : "h-9 px-4",
          className
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        Interest Sent
      </Button>
    );
  }

  if (interestStatus === 'PENDING_RECEIVED') {
    return (
      <Button
        onClick={handleAcceptInterest}
        className={cn(
          "bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-full gap-1.5 shadow-sm animate-pulse",
          variant === 'compact' ? "h-8 px-3" : "h-9 px-4",
          className
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        Accept Interest
      </Button>
    );
  }

  if (interestStatus === 'BLOCKED') {
    return (
      <Button
        disabled
        aria-disabled="true"
        variant="outline"
        className={cn(
          "text-muted-foreground font-bold text-xs rounded-full gap-1.5 opacity-50",
          variant === 'compact' ? "h-8 px-3" : "h-9 px-4",
          className
        )}
      >
        <Ban className="h-3.5 w-3.5" />
        Blocked
      </Button>
    );
  }

  return (
    <Button
      onClick={handleSendInterest}
      disabled={isSending}
      aria-busy={isSending ? "true" : "false"}
      aria-disabled={isSending ? "true" : "false"}
      className={cn(
        "bg-primary hover:opacity-95 text-white font-bold text-xs rounded-full gap-1.5 shadow-xs hover:shadow-glow-primary transition-all active:scale-95",
        variant === 'compact' ? "h-8 px-3" : "h-9 px-4",
        className
      )}
    >
      {isSending ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Sending...</span>
        </>
      ) : (
        <>
          <Heart className="h-3.5 w-3.5 fill-white/20" />
          <span>Send Interest</span>
        </>
      )}
    </Button>
  );
}
