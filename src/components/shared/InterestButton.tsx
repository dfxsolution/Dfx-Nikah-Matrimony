import React from 'react';
import { Button } from '@/components/ui/button';
import { Heart, CheckCircle2, MessageCircle, Ban, Loader2 } from 'lucide-react';
import {
  useRelationshipStatus,
  useSendInterest,
  useAcceptInterest,
} from '@/features/interests/hooks/useRelationship';
import { useUIStore } from '@/stores/ui.store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface InterestButtonProps {
  profileId: string;
  profileName?: string;
  variant?: 'default' | 'compact' | 'full';
  className?: string;
}

/**
 * Real backend-backed interest button (Stage 6). Status/direction come from
 * GET /relationships/:userId — never a local store — and "Send"/"Accept"
 * mutations always confirm against the backend before the UI reflects
 * success (no optimistic "Interest sent" shown before the API responds).
 */
export function InterestButton({
  profileId,
  profileName = 'Profile',
  variant = 'default',
  className,
}: InterestButtonProps) {
  const router = useRouter();
  const addToast = useUIStore((state) => state.addToast);

  const { data: relationship, isLoading: isStatusLoading } = useRelationshipStatus(profileId);
  const sendInterest = useSendInterest(profileId);
  const acceptInterest = useAcceptInterest(profileId);

  const handleSendInterest = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (sendInterest.isPending) return;
    try {
      await sendInterest.mutateAsync();
      addToast(`Interest sent to ${profileName}!`, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send interest.';
      addToast(message, 'error');
    }
  };

  const handleAcceptInterest = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!relationship?.interestId || acceptInterest.isPending) return;
    try {
      await acceptInterest.mutateAsync(relationship.interestId);
      addToast(`Accepted interest from ${profileName}!`, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to accept interest.';
      addToast(message, 'error');
    }
  };

  const handleOpenChat = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push('/messages');
  };

  // Loading the relationship for the first time — render the default (safe)
  // action state rather than guessing; the button becomes correct the
  // moment the real status resolves.
  if (isStatusLoading || !relationship) {
    return (
      <Button
        disabled
        aria-busy="true"
        className={cn(
          "bg-primary/60 text-white font-bold text-xs rounded-full gap-1.5 shadow-xs",
          variant === 'compact' ? "h-8 px-3" : "h-9 px-4",
          className
        )}
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      </Button>
    );
  }

  if (relationship.status === 'ACCEPTED') {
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

  if (relationship.status === 'BLOCKED') {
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

  if (relationship.status === 'INTEREST_SENT' && relationship.direction === 'RECEIVED') {
    return (
      <Button
        onClick={handleAcceptInterest}
        disabled={acceptInterest.isPending}
        aria-busy={acceptInterest.isPending ? 'true' : 'false'}
        className={cn(
          "bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-full gap-1.5 shadow-sm animate-pulse",
          variant === 'compact' ? "h-8 px-3" : "h-9 px-4",
          className
        )}
      >
        {acceptInterest.isPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <CheckCircle2 className="h-3.5 w-3.5" />
        )}
        Accept Interest
      </Button>
    );
  }

  if (relationship.status === 'INTEREST_SENT' && relationship.direction === 'SENT') {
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

  return (
    <Button
      onClick={handleSendInterest}
      disabled={sendInterest.isPending}
      aria-busy={sendInterest.isPending ? "true" : "false"}
      aria-disabled={sendInterest.isPending ? "true" : "false"}
      className={cn(
        "bg-primary hover:opacity-95 text-white font-bold text-xs rounded-full gap-1.5 shadow-xs hover:shadow-glow-primary transition-all active:scale-95",
        variant === 'compact' ? "h-8 px-3" : "h-9 px-4",
        className
      )}
    >
      {sendInterest.isPending ? (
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
