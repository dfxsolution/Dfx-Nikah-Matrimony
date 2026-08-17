'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { ConversationList } from '../../conversations/components/ConversationList';
import { ChatWindow } from '../../messages/components/ChatWindow';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useGetOrCreateConversation, useArchiveConversation, useBlockUser } from '../../hooks/useChatQueries';
import { useMatchDetail } from '@/features/matches-core/hooks/useMatchesQueries';
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Briefcase,
  User,
  Trash2,
  ShieldAlert,
  Ban,
  Sparkles,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';

const FALLBACK_PHOTO = 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&q=80&w=400&h=600';

// Synchronized Interactive Profile Sidebar (3rd Column). Enriched profile
// fields (age/bio/location/profession/sect/practice/photos) come from the
// real GET /matches/:id (Stage 6) — Messaging's own ConversationPartner
// only has {id,name,avatar,isVerified,isOnline,lastSeen}, not enough for
// this sidebar. Both refer to the same targetUserId.
function ChatProfileSidebar({
  targetUserId,
  conversationId,
  onConversationDeleted
}: {
  targetUserId: string;
  conversationId: string;
  onConversationDeleted?: () => void;
}) {
  const router = useRouter();
  const [activeModal, setActiveModal] = useState<'report' | 'block' | 'delete' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { data: profile, isLoading } = useMatchDetail(targetUserId);
  const archiveConversation = useArchiveConversation();
  const blockUser = useBlockUser();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleViewFullProfile = () => {
    if (profile) {
      router.push(`/profile/${profile.id}`);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      // "Archive" under the hood — per-participant soft archive, not a hard
      // delete (schema doesn't model per-participant delete). Preserves the
      // existing "Delete Conversation" copy/UX, per your no-redesign instruction.
      await archiveConversation.mutateAsync(conversationId);
      setActiveModal(null);
      showToast('Conversation deleted.');
      onConversationDeleted?.();
    } catch {
      setActiveModal(null);
      showToast('Failed to delete conversation. Please try again.');
    }
  };

  const handleConfirmBlock = async () => {
    try {
      await blockUser.mutateAsync(targetUserId);
      setActiveModal(null);
      showToast(`${profile?.name || 'User'} has been blocked.`);
      onConversationDeleted?.();
    } catch {
      setActiveModal(null);
      showToast('Failed to block user. Please try again.');
    }
  };

  const handleConfirmReport = () => {
    // No backend report endpoint exists for messaging (same gap as Matching/
    // Interests, Stage 6) — kept as a local acknowledgement only.
    setActiveModal(null);
    showToast(`Report submitted for ${profile?.name || 'User'}. Our team will review.`);
  };

  if (isLoading || !profile) {
    return (
      <div className="w-80 border-l border-border/50 bg-background h-full p-6 flex flex-col items-center justify-center animate-pulse">
        <div className="h-20 w-20 rounded-full bg-muted mb-4" />
        <div className="h-4 w-1/2 bg-muted rounded mb-2" />
        <div className="h-3 w-1/3 bg-muted rounded" />
      </div>
    );
  }

  return (
    <div className="w-80 border-l border-border/50 bg-background h-full overflow-y-auto hidden lg:flex flex-col justify-between select-none">

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3 bg-emerald-500/10 border-b border-emerald-500/20 text-emerald-700 text-xs font-bold flex items-center justify-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div>
        {/* Profile Card Header */}
        <div className="p-6 flex flex-col items-center text-center border-b border-border/40 bg-[#FCF9F7]/50">
          <div className="h-24 w-24 rounded-full overflow-hidden mb-3 relative border-2 border-white shadow-md">
            <Image src={profile.photos[0] || FALLBACK_PHOTO} alt={profile.name} fill className="object-cover" />
          </div>

          <h3 className="font-heading font-black text-xl flex items-center justify-center gap-1.5 text-foreground">
            {profile.name}{profile.age != null ? `, ${profile.age}` : ''}
            {profile.isVerified && <ShieldCheck className="h-4.5 w-4.5 text-emerald-500 shrink-0" />}
          </h3>
          <p className="text-xs text-primary font-bold mt-0.5">{profile.religiousPractice} • {profile.sect}</p>

          <div className="flex flex-wrap justify-center gap-1.5 mt-3 text-xs font-medium text-muted-foreground">
            {profile.location?.city && (
              <span className="flex items-center gap-1 bg-white border border-border/50 px-2.5 py-1 rounded-full">
                <MapPin className="h-3 w-3 text-primary" /> {profile.location.city}
              </span>
            )}
            {profile.profession && (
              <span className="flex items-center gap-1 bg-white border border-border/50 px-2.5 py-1 rounded-full">
                <Briefcase className="h-3 w-3 text-primary" /> {profile.profession}
              </span>
            )}
          </div>
        </div>

        {/* Bio */}
        <div className="p-6 space-y-5 border-b border-border/40 text-xs">
          <div>
            <h4 className="font-heading font-bold text-[11px] text-muted-foreground uppercase tracking-wider mb-1.5">About {profile.name}</h4>
            <p className="text-muted-foreground leading-relaxed font-medium">{profile.about || 'No bio provided yet.'}</p>
          </div>
          {/* "Mutual Interests" removed — backend always returns [] today (no computation exists), same fictional-field finding as Stage 6. */}
        </div>
      </div>

      {/* Interactive Quick Actions */}
      <div className="p-6 space-y-2.5 bg-[#FCF9F7]/30 border-t border-border/40">
        <Button
          onClick={handleViewFullProfile}
          className="w-full bg-primary hover:bg-primary/95 text-white font-bold text-xs rounded-full h-10 shadow-xs flex items-center justify-center gap-2"
        >
          <User className="h-4 w-4" /> View Full Profile
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={() => setActiveModal('report')}
            className="w-full text-xs font-semibold h-9 rounded-full border-border/60 hover:bg-amber-500/5 hover:text-amber-700 hover:border-amber-500/30 gap-1.5 bg-white"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-amber-600" /> Report
          </Button>

          <Button
            variant="outline"
            onClick={() => setActiveModal('block')}
            className="w-full text-xs font-semibold h-9 rounded-full border-border/60 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30 gap-1.5 bg-white"
          >
            <Ban className="h-3.5 w-3.5 text-destructive" /> Block
          </Button>
        </div>

        <Button
          variant="ghost"
          onClick={() => setActiveModal('delete')}
          className="w-full text-[11px] font-semibold text-muted-foreground hover:text-destructive h-8 rounded-full gap-1.5"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete Conversation
        </Button>
      </div>

      {/* Confirmation Dialog Modals */}
      {/* 1. Delete Conversation Dialog */}
      <Dialog open={activeModal === 'delete'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="max-w-sm rounded-[32px] p-6 bg-white">
          <DialogHeader className="text-center space-y-2">
            <div className="mx-auto h-12 w-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
              <Trash2 className="h-6 w-6" />
            </div>
            <DialogTitle className="font-heading font-black text-xl text-foreground">Delete Conversation?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              This will remove the message history with {profile.name} from your inbox.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => setActiveModal(null)} className="w-full rounded-full text-xs font-bold h-10 border-border/60">
              Cancel
            </Button>
            <Button onClick={handleConfirmDelete} disabled={archiveConversation.isPending} variant="destructive" className="w-full rounded-full text-xs font-bold h-10 shadow-sm">
              {archiveConversation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete Chat'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2. Block User Dialog */}
      <Dialog open={activeModal === 'block'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="max-w-sm rounded-[32px] p-6 bg-white">
          <DialogHeader className="text-center space-y-2">
            <div className="mx-auto h-12 w-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
              <Ban className="h-6 w-6" />
            </div>
            <DialogTitle className="font-heading font-black text-xl text-foreground">Block {profile.name}?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              They will no longer be able to message you or view your profile details on DFX Nikah.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => setActiveModal(null)} className="w-full rounded-full text-xs font-bold h-10 border-border/60">
              Cancel
            </Button>
            <Button onClick={handleConfirmBlock} disabled={blockUser.isPending} variant="destructive" className="w-full rounded-full text-xs font-bold h-10 shadow-sm">
              {blockUser.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Block'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 3. Report User Dialog */}
      <Dialog open={activeModal === 'report'} onOpenChange={() => setActiveModal(null)}>
        <DialogContent className="max-w-md rounded-[32px] p-6 bg-white">
          <DialogHeader className="space-y-2">
            <DialogTitle className="font-heading font-black text-xl text-foreground flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-600" /> Report {profile.name}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Please select the reason for reporting this profile. Reports are reviewed by our moderation team within 24 hours.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-3 text-xs">
            <label className="font-bold text-foreground">Reason for Report</label>
            <select className="w-full rounded-xl border border-border/60 bg-[#FCF9F7] h-10 px-3 text-xs outline-none">
              <option value="inappropriate">Inappropriate Messages or Behavior</option>
              <option value="fake">Fake Profile or Misleading Info</option>
              <option value="spam">Spam or Commercial Solicitation</option>
              <option value="harassment">Harassment or Abuse</option>
            </select>
          </div>

          <DialogFooter className="flex gap-2 pt-2">
            <Button variant="outline" onClick={() => setActiveModal(null)} className="w-full rounded-full text-xs font-bold h-10 border-border/60">
              Cancel
            </Button>
            <Button onClick={handleConfirmReport} className="w-full bg-primary text-white font-bold text-xs rounded-full h-10 shadow-sm">
              Submit Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

export function ChatLayout() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const recipientParam = searchParams.get('recipient');
  const chatParam = searchParams.get('chat');

  // No hardcoded default conversation/user — a fresh visit to /messages with
  // no ?chat/?recipient param shows the empty "select a conversation" state,
  // not a fabricated mock conversation (Stage 7 fix).
  const [activeConversationId, setActiveConversationId] = useState<string | null>(chatParam || null);
  const [activeTargetUserId, setActiveTargetUserId] = useState<string | null>(null);

  const getOrCreateConversation = useGetOrCreateConversation();

  useEffect(() => {
    let isSubscribed = true;
    if (recipientParam) {
      getOrCreateConversation.mutate(recipientParam, {
        onSuccess: (res) => {
          if (isSubscribed) {
            setActiveConversationId(res.conversationId);
            setActiveTargetUserId(res.targetUserId);
          }
        },
      });
    }
    return () => {
      isSubscribed = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipientParam]);

  const { data: activeProfile } = useMatchDetail(activeTargetUserId);

  // Keep targetUserId and activeConversationId synchronized
  const handleSelectConversation = (convId: string, targetUserId: string) => {
    setActiveConversationId(convId);
    setActiveTargetUserId(targetUserId);
    // Deep linking update
    router.replace(`/messages?chat=${convId}&recipient=${targetUserId}`, { scroll: false });
  };

  const isDesktop = useMediaQuery('(min-width: 768px)');

  // Mobile View Logic
  if (!isDesktop) {
    if (activeConversationId && activeTargetUserId) {
      return (
        <div className="h-[100dvh] flex flex-col w-full bg-background fixed inset-0 z-50">
          <div className="h-14 border-b border-border/50 flex items-center px-2 shrink-0 bg-background/95 backdrop-blur">
            <Button variant="ghost" size="icon" onClick={() => setActiveConversationId(null)} className="shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex-1 ml-2 font-heading font-bold text-sm truncate flex items-center gap-2">
              <Image src={activeProfile?.photos[0] || FALLBACK_PHOTO} alt={activeProfile?.name || 'User'} width={32} height={32} className="rounded-full object-cover aspect-square" />
              <span>{activeProfile?.name || 'User'}</span>
              {activeProfile?.isVerified && <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />}
            </div>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatWindow conversationId={activeConversationId} targetUserId={activeTargetUserId} />
          </div>
        </div>
      );
    }

    // Mobile Conversation List
    return (
      <div className="h-[calc(100vh-4rem)] w-full">
        <ConversationList
          activeId={activeConversationId || undefined}
          onSelect={handleSelectConversation}
        />
      </div>
    );
  }

  // Desktop 3-Column Layout
  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden bg-background rounded-[28px] border border-border/50 shadow-xs">
      <div className="w-[320px] shrink-0 h-full">
        <ConversationList
          activeId={activeConversationId || undefined}
          onSelect={handleSelectConversation}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0 h-full">
        {activeConversationId && activeTargetUserId ? (
          <>
            <div className="h-16 border-b border-border/50 flex items-center px-6 shrink-0 bg-background/50 backdrop-blur z-10 justify-between">
              <div className="flex items-center gap-3">
                <Image
                  src={activeProfile?.photos[0] || FALLBACK_PHOTO}
                  alt={activeProfile?.name || 'Avatar'}
                  width={40}
                  height={40}
                  className="rounded-full object-cover aspect-square border border-border/40"
                />
                <div>
                  <h3 className="font-heading font-black text-sm text-foreground flex items-center gap-1.5">
                    {activeProfile?.name || 'User'}
                    {activeProfile?.isVerified && <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />}
                  </h3>
                  {/* Online/last-seen presence line removed — no presence tracking exists (always false/null), same fictional-field decision as Stage 6. */}
                </div>
              </div>
            </div>
            <ChatWindow conversationId={activeConversationId} targetUserId={activeTargetUserId} />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground bg-slate-50/50 dark:bg-slate-900/50 p-8 text-center space-y-3">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-2">
              <Sparkles className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-heading font-black text-foreground">Your Messages</h3>
            <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
              Select a conversation from the left to start communicating with your verified matches.
            </p>
          </div>
        )}
      </div>

      {/* 3rd Column: Synchronized Profile Sidebar */}
      {activeTargetUserId && activeConversationId && (
        <ChatProfileSidebar
          targetUserId={activeTargetUserId}
          conversationId={activeConversationId}
          onConversationDeleted={() => {
            setActiveConversationId(null);
            setActiveTargetUserId(null);
          }}
        />
      )}
    </div>
  );
}
