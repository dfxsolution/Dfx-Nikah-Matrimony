
'use client';

import React, { useEffect, useState } from 'react';
import { useMatchFeed } from '@/features/matches-core/hooks/useMatchesQueries';
import { ProfileCard } from '@/components/shared/ProfileCard';
import { useInView } from 'react-intersection-observer';

import { Loader2, CheckCircle2, SlidersHorizontal, Calendar, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useAuth } from '@/providers/AuthProvider';
import { AuthModal } from '@/components/shared/AuthModal';
import { useSubscriptionStore } from '@/features/subscription/store/useSubscriptionStore';



function MatchCardSkeleton() {
  return (
    <div className="relative aspect-[4/5] w-full rounded-[32px] overflow-hidden bg-muted animate-pulse border border-border/10 shadow-sm">
      <div className="absolute top-4 left-4 flex gap-2">
        <div className="h-5 w-16 bg-white/20 rounded-full" />
        <div className="h-5 w-20 bg-white/20 rounded-full" />
      </div>
      
      {/* Bottom details skeleton */}
      <div className="absolute bottom-0 left-0 w-full p-5 space-y-3 bg-gradient-to-t from-black/60 to-transparent">
        <div className="h-7 w-2/3 bg-white/30 rounded-lg" />
        <div className="h-4 w-1/2 bg-white/20 rounded-md" />
        <div className="flex gap-2 pt-1">
          <div className="h-5 w-12 bg-white/20 rounded-full" />
          <div className="h-5 w-16 bg-white/20 rounded-full" />
        </div>
      </div>
    </div>
  );
}


export function MatchFeed() {


  const { isAuthenticated } = useAuth();
  const { requireCapability } = useSubscriptionStore();
  const [authModalState, setAuthModalState] = useState<{ isOpen: boolean; actionName?: string }>({
    isOpen: false,
  });


  const { 
    data, 
    isLoading, 
    isError, 
    fetchNextPage, 
    hasNextPage, 
    isFetchingNextPage 
  } = useMatchFeed();

  // Infinite scroll trigger
  const { ref, inView } = useInView({
    threshold: 0,
    rootMargin: '400px',
  });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Protected Action Handler
  const handleProtectedAction = (actionName: string, authenticatedCallback?: () => void) => {
    if (!isAuthenticated) {
      setAuthModalState({ isOpen: true, actionName });
    } else {
      authenticatedCallback?.();
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <MatchCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full bg-destructive/10 border border-destructive/20 rounded-[32px] p-8 text-center space-y-4">
        <p className="text-destructive font-medium text-sm">Failed to load match recommendations.</p>
        <Button onClick={() => window.location.reload()} variant="outline" className="rounded-full">
          Retry Loading
        </Button>
      </div>
    );
  }

  const matches = data?.pages.flatMap((page) => page.data) || [];

  if (matches.length === 0) {
    return (
      <div className="w-full bg-white border border-border/40 rounded-[32px] p-12 text-center shadow-xs space-y-6 animate-in fade-in duration-300">
        <div className="space-y-2 max-w-md mx-auto">
          <h3 className="font-heading font-extrabold text-2xl text-foreground">No matches found</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            We couldn&apos;t find profiles matching all your active filters. Try broadening your criteria or resetting filters.
          </p>

        </div>
        <div className="pt-2">
          <Button variant="outline" onClick={() => window.location.reload()} className="rounded-full px-6">
            Reset Filters
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4 gap-6">
        {matches.map((profile, index) => (
          <div 
            key={profile.id}
            className="animate-in fade-in slide-in-from-bottom-6 duration-300"
            style={{ animationDelay: `${(index % 4) * 60}ms` }}
          >
            <ProfileCard
              profile={{
                id: profile.id,
                name: profile.name,
                age: profile.age ?? 0,
                location: `${profile.location?.city || 'Location'}, ${profile.location?.country || 'UK'}`,
                profession: profile.profession || 'Professional',
                education: profile.education || 'Graduate',
                sect: profile.sect || 'Sunni',
                practiceLevel: profile.religiousPractice || 'Practicing',
                photoUrl: profile.photos?.[0] || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
                compatibilityScore: profile.compatibilityScore || 90,
                verified: true,
                premium: profile.isPremium || false,
              }}
            />
          </div>
        ))}

      </div>
      
      {/* 2. Loading Trigger Point & caught-up block */}
      <div ref={ref} className="w-full flex justify-center py-6">
        {isFetchingNextPage && <Loader2 className="h-7 w-7 animate-spin text-primary" />}
        
        {!hasNextPage && matches.length > 0 && (
          <div className="w-full max-w-3xl bg-white border border-border/40 rounded-[32px] p-8 text-center shadow-xs space-y-6 mt-6 animate-in fade-in duration-300">
            <div className="mx-auto h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-2 max-w-lg mx-auto">
              <h3 className="font-heading font-extrabold text-xl text-foreground">You&apos;re completely caught up!</h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                You&apos;ve reviewed all active compatible profiles matching your current criteria today. New verified profiles are added daily.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-semibold">
              <Link href="/events">
                <Button variant="outline" className="rounded-full border-border/60 hover:text-primary gap-2 h-10 px-5">
                  <Calendar className="h-4 w-4" /> Explore Matrimonial Events
                </Button>
              </Link>
              <Link href="/premium">
                <Button className="bg-primary hover:bg-primary/95 text-white rounded-full gap-2 h-10 px-5 shadow-sm">
                  <Crown className="h-4 w-4" /> Unlock Spotlight Access
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Guest Auth Modal */}
      <AuthModal 
        isOpen={authModalState.isOpen}
        onClose={() => setAuthModalState({ isOpen: false })}
        actionName={authModalState.actionName}
      />
    </div>
  );
}