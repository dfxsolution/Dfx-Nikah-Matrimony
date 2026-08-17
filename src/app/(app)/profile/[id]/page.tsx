'use client';

import React from 'react';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { useParams, useRouter } from 'next/navigation';
import { useMatchDetail } from '@/features/matches-core/hooks/useMatchesQueries';
import { useRelationshipStatus, useSendInterest, useWithdrawInterest } from '@/features/interests/hooks/useRelationship';
import { ProfileLayout } from '@/components/shared/layouts/ProfileLayout';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ProfileSection, InfoItem } from '@/features/profile/components/sections/ProfileSectionGrid';
import { Badge } from '@/components/ui/badge';
import { ShieldCheck, MapPin, Heart, Star, Flag, MessageCircle, ChevronLeft, Check, Bookmark } from 'lucide-react';
import { useMatchActions } from '@/hooks/useMatchActions';
import { useUIStore } from '@/stores/ui.store';
import { cn } from '@/lib/utils';

/**
 * This screen shows a single Matching-domain candidate, not the Profile
 * domain's own /profile/:id — it now sources from GET /matches/:id (Stage
 * 6), replacing the Stage 5-era mock (see profileService.ts::getPublicProfile,
 * left deliberately mocked at the time specifically because Matching wasn't
 * integrated yet). Interest state comes from the real relationship API, not
 * a local store.
 */
const FALLBACK_PHOTO = 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&q=80&w=800';

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: profile, isLoading, isError } = useMatchDetail(id);
  const { data: relationship } = useRelationshipStatus(id);
  const sendInterest = useSendInterest(id);
  const withdrawInterest = useWithdrawInterest(id);
  const {
    isLiked,
    isSaved,
    loadingAction,
    handleToggleSave,
    handleBlockProfile,
    handleReportProfile
  } = useMatchActions(profile?.id || id);
  const addToast = useUIStore((state) => state.addToast);
  const actionLoading = Boolean(loadingAction) || sendInterest.isPending || withdrawInterest.isPending;
  const isInterestAccepted = relationship?.status === 'ACCEPTED';
  const isInterestSent = relationship?.status === 'INTEREST_SENT' && relationship.direction === 'SENT';

  const onSendInterest = async () => {
    try {
      await sendInterest.mutateAsync();
      addToast(`Interest sent to ${profile?.name || 'this profile'}!`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to send interest.', 'error');
    }
  };

  const onWithdrawInterest = async () => {
    if (!relationship?.interestId) return;
    try {
      await withdrawInterest.mutateAsync(relationship.interestId);
      addToast(`Withdrew interest for ${profile?.name || 'this profile'}.`, 'info');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to withdraw interest.', 'error');
    }
  };

  if (isLoading) {
    return (
      <ProfileLayout>
        <div className="space-y-8 animate-pulse p-4 max-w-5xl mx-auto">
          <Skeleton className="h-[400px] w-full rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
      </ProfileLayout>
    );
  }

  if (isError || !profile) {
    return (
      <ProfileLayout>
        <div className="max-w-md mx-auto my-16 p-8 text-center bg-white rounded-3xl border border-border/40 shadow-sm space-y-4">
          <div className="h-12 w-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto text-xl font-bold">!</div>
          <h2 className="text-xl font-heading font-black text-foreground">Profile Not Found</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">The requested profile could not be found or has been updated.</p>
          <Button onClick={() => router.push('/matches')} className="rounded-full text-xs font-bold px-6 h-10 bg-primary text-white">Back to Matches</Button>
        </div>
      </ProfileLayout>
    );
  }

  const handleMessageClick = () => {
    router.push(`/messages?recipient=${profile.id}`);
    addToast(`Opening direct chat line with ${profile.name}.`, 'info');
  };

  return (
    <ProfileLayout>
      <div className="max-w-5xl mx-auto py-8 px-4 space-y-8">
        
        <Button variant="ghost" onClick={() => router.back()} className="mb-4 text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4 mr-1" /> Back to Matches
        </Button>

        {/* Profile Hero Gallery */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 h-[500px] border border-border/50 group shadow-lg">
          {/* Real candidates can have zero uploaded photos — fall back rather than pass undefined to next/image. */}
          <Image src={profile.photos[0] || FALLBACK_PHOTO} alt="" fill className="object-cover blur-2xl opacity-40 scale-125 pointer-events-none" />
          {/* Natural Portrait Photo Centered */}
          <Image src={profile.photos[0] || FALLBACK_PHOTO} alt={profile.name} fill className="object-cover md:object-contain object-top transition-transform duration-500 group-hover:scale-102" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />
          
          <div className="absolute bottom-8 left-8 right-8 z-10 flex flex-col md:flex-row justify-between items-end gap-6">
            <div>
              <div className="flex gap-2 mb-3">
                {profile.isPremium && <Badge className="bg-amber-500 text-black border-0">Premium</Badge>}
                {profile.isVerified && (
                  <Badge className="bg-emerald-500 text-white border-0 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </Badge>
                )}
              </div>
              
              {/* isOnline dot removed — backend always returns false today (no presence tracking yet). */}
              <h1 className="text-4xl md:text-5xl font-bold font-heading text-white drop-shadow-md flex items-center gap-4">
                {profile.name}, {profile.age}
              </h1>
              <div className="flex items-center gap-4 mt-3 text-white/90 font-medium">
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {profile.location.city}, {profile.location.country}</span>
              </div>
            </div>
            
            {/* Primary Actions */}
            <div className="flex gap-3 w-full md:w-auto">
              <Button 
                variant="outline" 
                size="icon" 
                onClick={() => handleToggleSave(profile.id, profile.name)}
                className="bg-white/10 backdrop-blur-md text-white border-white/20 hover:bg-white/20 hover:text-white shrink-0 h-12 w-12 rounded-full"
              >
                <Bookmark className={cn("h-5 w-5", isSaved && "fill-current text-amber-400")} />
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                onClick={handleMessageClick}
                className="bg-white/10 backdrop-blur-md text-white border-white/20 hover:bg-white/20 hover:text-white shrink-0 h-12 w-12 rounded-full"
              >
                <MessageCircle className="h-5 w-5" />
              </Button>
              
              {isInterestAccepted ? (
                <Button 
                  disabled
                  className="bg-emerald-600 text-white shadow-premium flex-1 md:w-48 h-12 rounded-full text-base font-semibold"
                >
                  <Check className="h-5 w-5 mr-2" /> Connected
                </Button>
              ) : isInterestSent ? (
                <Button
                  disabled={actionLoading}
                  onClick={onWithdrawInterest}
                  className="bg-emerald-700/80 hover:bg-destructive text-white shadow-premium flex-1 md:w-48 h-12 rounded-full text-sm font-semibold transition-all group/btn"
                >
                  <Check className="h-4 w-4 mr-1.5 group-hover/btn:hidden" />
                  <span className="group-hover/btn:hidden">Interest Sent</span>
                  <span className="hidden group-hover/btn:inline">Withdraw Interest</span>
                </Button>
              ) : (
                <Button
                  disabled={actionLoading}
                  onClick={onSendInterest}
                  className="bg-gradient-to-r from-primary to-secondary hover:opacity-95 shadow-premium flex-1 md:w-48 h-12 rounded-full text-base font-semibold text-white transition-all"
                >
                  <Heart className="h-5 w-5 mr-2" /> Connect
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Compatibility Banner */}
        {profile.compatibilityScore && (
          <div className="p-4 md:p-6 rounded-2xl bg-primary/5 border border-primary/20 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-primary flex items-center gap-2">
                <Star className="h-5 w-5 fill-primary" /> 
                {profile.compatibilityScore}% Match
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                You share similar Islamic values and lifestyle preferences.
              </p>
            </div>
            {/* "Mutual Interests" chips removed — backend always returns
                mutualInterests: [] today (no computation exists yet). */}
          </div>
        )}

        {/* Sections Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            <ProfileSection title="About" isEditable={false}>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap font-medium">
                {profile.about || 'Practicing Muslim dedicated to Deen, family values, and personal growth.'}
              </p>
            </ProfileSection>

            <ProfileSection title="Islamic Details" isEditable={false}>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
                <InfoItem label="Sect" value={<span className="capitalize">{profile.sect}</span>} />
                <InfoItem label="Religious Practice" value={<span className="capitalize">{profile.religiousPractice}</span>} />
              </div>
            </ProfileSection>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <ProfileSection title="Professional & Education" isEditable={false}>
              <div className="space-y-6">
                <InfoItem label="Profession" value={profile.profession} />
                <InfoItem label="Education" value={profile.education} />
              </div>
            </ProfileSection>

            <div className="flex flex-col gap-3 p-4 rounded-xl border border-border/50 bg-muted/20">
               <Button 
                 variant="ghost" 
                 onClick={() => handleReportProfile(profile.id, profile.name)}
                 className="justify-start text-muted-foreground hover:text-foreground"
               >
                 <Flag className="h-4 w-4 mr-2" /> Report Profile
               </Button>
               <Button 
                 variant="ghost" 
                 onClick={() => handleBlockProfile(profile.id, profile.name)}
                 className="justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
               >
                 <ShieldCheck className="h-4 w-4 mr-2" /> Block User
               </Button>
            </div>
          </div>
        </div>
      </div>
    </ProfileLayout>
  );
}
