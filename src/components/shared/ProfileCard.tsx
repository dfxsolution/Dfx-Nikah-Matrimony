'use client';

import React from 'react';
import Image from 'next/image';
import { InterestButton } from '@/components/shared/InterestButton';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { MapPin, Briefcase, GraduationCap, ShieldCheck, Crown, Sparkles, Heart, X } from 'lucide-react';
import { useUIStore } from '@/stores/ui.store';
import { useMatchActions } from '@/hooks/useMatchActions';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Display shape this card renders (deliberately UI-shaped: flat `location`
 * string, `photoUrl`, `verified`/`premium` booleans) — callers map their own
 * domain type onto this before rendering (see MatchFeed.tsx). Was previously
 * imported from the now-deleted `stores/match.store.ts`, whose Zustand store
 * itself had zero real consumers (duplicate mock store flagged in the Stage
 * 6 pre-integration audit) — only this type was actually used.
 */
export interface MatchProfile {
  id: string;
  name: string;
  age: number;
  location: string;
  profession: string;
  education: string;
  sect: string;
  practiceLevel: string;
  photoUrl: string;
  compatibilityScore: number;
  verified: boolean;
  premium: boolean;
  bio?: string;
  whyRecommended?: string[];
}

export interface ProfileCardProps {
  profile: MatchProfile;
  variant?: 'default' | 'compact' | 'hero' | 'horizontal' | 'dailyRecommendation';
  className?: string;
  onViewDetails?: (profile: MatchProfile) => void;
}

export function ProfileCard({
  profile,
  variant = 'default',
  className,
  onViewDetails,
}: ProfileCardProps) {
  const router = useRouter();
  const openProfileModal = useUIStore((state) => state.openProfileModal);
  const { isLiked, isSkipped, handleToggleLike, handleSkip } = useMatchActions(profile.id);

  const handleCardClick = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (onViewDetails) {
      onViewDetails(profile);
    } else {
      openProfileModal(profile);
      router.push(`/profile/${profile.id}`);
    }
  };

  if (isSkipped && variant === 'dailyRecommendation') {
    return null; // Card exit
  }

  if (variant === 'horizontal') {
    return (
      <div
        onClick={handleCardClick}
        className={cn(
          "group flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-card border border-border/30 hover:border-primary/40 shadow-sm hover:shadow-md transition-all cursor-pointer",
          className
        )}
      >
        <div className="relative h-20 w-20 rounded-xl overflow-hidden shrink-0">
          <Image
            src={profile.photoUrl}
            alt={profile.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {profile.verified && (
            <div className="absolute top-1 right-1 bg-emerald-500 text-white rounded-full p-0.5">
              <ShieldCheck className="h-3 w-3" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-heading font-bold text-sm text-foreground truncate">{profile.name}, {profile.age}</h4>
            {profile.premium && (
              <Badge variant="secondary" className="bg-amber-500/10 text-amber-600 text-[10px] px-1.5 py-0 h-4">
                <Crown className="h-2.5 w-2.5 mr-0.5" /> Gold
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate mt-0.5 flex items-center gap-1">
            <MapPin className="h-3 w-3 shrink-0" /> {profile.location}
          </p>
          <p className="text-xs text-muted-foreground truncate mt-0.5 flex items-center gap-1">
            <Briefcase className="h-3 w-3 shrink-0" /> {profile.profession}
          </p>
        </div>

        <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
          <InterestButton profileId={profile.id} profileName={profile.name} variant="compact" />
        </div>
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div
        onClick={handleCardClick}
        className={cn(
          "group relative overflow-hidden rounded-[28px] bg-white dark:bg-card border border-border/30 shadow-md hover:shadow-lg transition-all cursor-pointer grid grid-cols-1 md:grid-cols-2 h-full",
          className
        )}
      >
        <div className="relative h-52 sm:h-60 md:h-full md:min-h-0 flex-1">
          <Image
            src={profile.photoUrl}
            alt={profile.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-[center_15%] group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:hidden" />
          <div className="absolute top-4 left-4 flex gap-2 z-10">
            <Badge className="bg-emerald-500 text-white font-bold text-xs px-2.5 py-1 shadow-xs border-0">
              <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Verified
            </Badge>
            <Badge className="bg-primary/90 text-white font-bold text-xs px-2.5 py-1 shadow-xs border-0">
              <Sparkles className="h-3.5 w-3.5 mr-1" /> {profile.compatibilityScore}% Match
            </Badge>
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between h-full space-y-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Recommended For You</span>
              <span className="text-xs text-muted-foreground font-semibold">{profile.compatibilityScore}% Compatible</span>
            </div>
            <h3 className="font-heading font-black text-2xl text-foreground mt-1">{profile.name}, {profile.age}</h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1 font-medium">
              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" /> {profile.location}
            </p>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1 font-medium">
              <Briefcase className="h-3.5 w-3.5 text-primary shrink-0" /> {profile.profession} • {profile.education}
            </p>
          </div>

          {profile.whyRecommended && profile.whyRecommended.length > 0 && (
            <div className="bg-[#FCF9F7] dark:bg-muted/40 p-3 rounded-2xl border border-border/30 space-y-1">
              <p className="text-[11px] font-bold text-foreground uppercase tracking-wider">Why we recommend {profile.name}:</p>
              {profile.whyRecommended.slice(0, 2).map((reason, idx) => (
                <p key={idx} className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <span className="text-primary font-bold">•</span> {reason}
                </p>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 mt-auto pt-2" onClick={(e) => e.stopPropagation()}>
            <InterestButton profileId={profile.id} profileName={profile.name} className="flex-1" />
            <button
              onClick={handleCardClick}
              className="px-4 py-2.5 text-xs font-bold text-foreground hover:text-primary transition-colors whitespace-nowrap shrink-0"
            >
              View Full Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={handleCardClick}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-[28px] bg-white dark:bg-card border border-border/30 hover:border-primary/40 shadow-sm hover:shadow-md transition-all cursor-pointer h-full",
        className
      )}
    >
      <div className="relative aspect-[4/3.8] w-full overflow-hidden">
        <Image
          src={profile.photoUrl}
          alt={profile.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-[center_15%] group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Badge className="bg-black/40 backdrop-blur-md text-white font-bold text-[11px] border border-white/20">
              {profile.compatibilityScore}% Match
            </Badge>
            {profile.premium && (
              <Badge className="bg-amber-500 text-black font-bold text-[10px] px-2 py-0.5 border-0">
                Gold
              </Badge>
            )}
          </div>
          {profile.verified && (
            <Badge className="bg-emerald-500 text-white font-bold text-[10px] px-2 py-0.5">
              <ShieldCheck className="h-3 w-3 mr-0.5" /> Verified
            </Badge>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 text-white">
          <h4 className="font-heading font-black text-lg text-white leading-tight">{profile.name}, {profile.age}</h4>
          <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5 truncate">
            <MapPin className="h-3 w-3 shrink-0 text-white/70" /> {profile.location}
          </p>
          <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5 truncate">
            <Briefcase className="h-3 w-3 shrink-0 text-white/70" /> {profile.profession}
          </p>
          <div className="flex gap-1.5 mt-2">
            <Badge variant="secondary" className="bg-white/20 text-white backdrop-blur-xs text-[10px] px-2 py-0">
              {profile.sect}
            </Badge>
            <Badge variant="secondary" className="bg-white/20 text-white backdrop-blur-xs text-[10px] px-2 py-0">
              {profile.practiceLevel}
            </Badge>
          </div>
        </div>
      </div>

      <div className="p-3.5 bg-white dark:bg-card flex items-center justify-between gap-2 border-t border-border/20" onClick={(e) => e.stopPropagation()}>
        {variant === 'dailyRecommendation' ? (
          <>
            <Button
              variant="outline"
              className="flex-1 border-border/50 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/20 transition-colors h-9 rounded-full text-xs font-semibold"
              onClick={() => handleSkip(profile.id)}
            >
              <X className="h-3.5 w-3.5 mr-1.5" /> Skip
            </Button>
            <Button
              variant="default"
              className={cn(
                "flex-1 transition-all h-9 rounded-full text-xs font-semibold text-white",
                isLiked
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-gradient-to-r from-primary to-primary/80 hover:opacity-95 shadow-sm"
              )}
              onClick={() => handleToggleLike(profile.id, profile.name)}
            >
              <Heart className={cn("h-3.5 w-3.5 mr-1.5 transition-transform", isLiked && "fill-current scale-110")} />
              {isLiked ? 'Liked' : 'Like'}
            </Button>
          </>
        ) : (
          <InterestButton profileId={profile.id} profileName={profile.name} variant="compact" className="w-full" />
        )}
      </div>
    </div>
  );
}
