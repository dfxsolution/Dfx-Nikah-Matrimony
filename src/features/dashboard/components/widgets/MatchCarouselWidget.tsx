'use client';

import React from 'react';
import { useMatchFeed } from '@/features/matches-core/hooks/useMatchesQueries';
import { MatchCard } from '@/features/matches/components/cards/MatchCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

import { useFilterStore, Filters } from '@/features/matches-core/store/useFilterStore';
import { useRouter } from 'next/navigation';

interface MatchCarouselWidgetProps {
  title: string;
  subtitle?: string;
  viewAllLink?: string;
  presetFilters?: Filters;
  isAIRecommended?: boolean;
}

export function MatchCarouselWidget({ 
  title, 
  subtitle, 
  viewAllLink = '/matches', 
  presetFilters,
  isAIRecommended 
}: MatchCarouselWidgetProps) {
  const router = useRouter();
  const applyPreset = useFilterStore((state) => state.applyPreset);
  
  // In a real scenario, this hook could accept specific filters from props 
  // to fetch exactly "Verified Only" or "Premium Only" for this widget.
  // For the mock, we use the base feed query.
  const { data, isLoading, isError } = useMatchFeed();

  const handleViewAll = () => {
    if (presetFilters) {
      applyPreset(presetFilters);
    }
    router.push(viewAllLink);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-80 w-64 shrink-0 rounded-premium" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !data?.pages[0]?.data) {
    return null; // Don't crash the dashboard if one widget fails
  }

  const matches = data.pages[0].data;
  
  if (matches.length === 0) return null;

  return (
    <div className="space-y-4 relative w-full">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-xl font-bold font-heading flex items-center gap-2">
            {isAIRecommended && <Sparkles className="h-5 w-5 text-primary" />}
            {title}
          </h3>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <Button variant="ghost" size="sm" onClick={handleViewAll} className="hidden sm:flex hover:text-primary">
          View All <ArrowRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      {/* Native Snap Scroll Container */}
      <div className="flex gap-4 overflow-x-auto pb-6 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory hide-scrollbar">
        {matches.map((profile) => (
          <div key={profile.id} className="w-[280px] shrink-0 snap-center sm:snap-start">
            <MatchCard 
              profile={profile}
              variant="compact" 
            />
          </div>
        ))}
      </div>
      
      <Button variant="ghost" size="sm" onClick={handleViewAll} className="w-full sm:hidden text-muted-foreground hover:text-primary">
        View All {title} <ArrowRight className="h-4 w-4 ml-1" />
      </Button>
    </div>
  );
}
