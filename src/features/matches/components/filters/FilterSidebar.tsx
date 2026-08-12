'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useFilterStore } from '@/features/matches-core/store/useFilterStore';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter
} from '@/components/ui/dialog';
import { SlidersHorizontal, RotateCcw, ChevronDown, Check, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export function FilterSidebar() {
  const { filters, setFilter, resetFilters } = useFilterStore();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  
  // Ref for click-away dropdown closing
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Popover click outside handler
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter values
  const isVerified = !!filters.verifiedOnly;
  const isPremium = !!filters.premiumOnly;
  const isOnline = !!filters.onlineNow;
  const currentSect = filters.sect || 'any';
  const currentPractice = filters.practice || 'any';
  const currentSort = filters.sortBy || 'best';

  // Labels for display
  const sectLabels: Record<string, string> = {
    any: 'Any Sect',
    sunni: 'Sunni',
    shia: 'Shia',
    just_muslim: 'Just Muslim'
  };

  const practiceLabels: Record<string, string> = {
    any: 'Any Practice',
    very_practicing: 'Very Practicing',
    practicing: 'Practicing',
    moderately_practicing: 'Moderately Practicing'
  };

  const sortLabels: Record<string, string> = {
    best: 'Best Match',
    compatibility: 'Highest Compatibility',
    active: 'Recently Active',
    newest: 'Newest Profiles',
    distance: 'Distance'
  };

  // Local state for the advanced modal filters
  const [tempLocation, setTempLocation] = useState(filters.location || '');



  const handleApplyMoreFilters = () => {
    setFilter('location', tempLocation || undefined);
    setIsMoreOpen(false);
  };

  const toggleDropdown = (name: string) => {
    if (activeDropdown === name) {
      setActiveDropdown(null);
    } else {
      setActiveDropdown(name);
    }
  };

  // Count active filters
  const activeFilterCount = 
    (isVerified ? 1 : 0) + 
    (isPremium ? 1 : 0) + 
    (isOnline ? 1 : 0) + 
    (filters.sect ? 1 : 0) + 
    (filters.practice ? 1 : 0) + 
    (filters.ageRange ? 1 : 0) + 
    (filters.location ? 1 : 0);

  return (
    <div className="w-full">
      {/* 1. DESKTOP TWO-REGION FILTER TOOLBAR */}
      <div className="hidden md:flex items-center justify-between gap-2 py-0.5 w-full select-none">
        {/* LEFT REGION: Filter Chips & Dropdowns */}
        <div ref={dropdownRef} className="flex items-center gap-1.5 min-w-0 flex-1 overflow-x-auto scrollbar-none py-0.5">
          
          {/* Toggle Pill: Verified */}
          <button
            onClick={() => setFilter('verifiedOnly', !isVerified)}
            className={cn(
              "px-2.5 py-1 h-8 rounded-full text-xs font-bold border transition-all duration-150 flex items-center gap-1 shrink-0 whitespace-nowrap select-none",
              isVerified 
                ? "bg-emerald-500/10 border-emerald-500 text-emerald-700 shadow-xs" 
                : "bg-white border-border/80 text-muted-foreground hover:text-foreground hover:bg-[#FCF9F7]"
            )}
          >
            Verified {isVerified && <span className="text-[10px] text-emerald-600">✓</span>}
          </button>

          {/* Toggle Pill: Premium */}
          <button
            onClick={() => setFilter('premiumOnly', !isPremium)}
            className={cn(
              "px-2.5 py-1 h-8 rounded-full text-xs font-bold border transition-all duration-150 flex items-center gap-1 shrink-0 whitespace-nowrap select-none",
              isPremium 
                ? "bg-amber-500/10 border-amber-500 text-amber-700 shadow-xs" 
                : "bg-white border-border/80 text-muted-foreground hover:text-foreground hover:bg-[#FCF9F7]"
            )}
          >
            Premium {isPremium && <span className="text-[10px] text-amber-600">✓</span>}
          </button>

          {/* Toggle Pill: Online Now */}
          <button
            onClick={() => setFilter('onlineNow', !isOnline)}
            className={cn(
              "px-2.5 py-1 h-8 rounded-full text-xs font-bold border transition-all duration-150 flex items-center gap-1 shrink-0 whitespace-nowrap select-none",
              isOnline 
                ? "bg-primary/10 border-primary text-primary shadow-xs" 
                : "bg-white border-border/80 text-muted-foreground hover:text-foreground hover:bg-[#FCF9F7]"
            )}
          >
            Online {isOnline && <span className="text-[10px]">●</span>}
          </button>

          {/* Dropdown Pill: Age Range */}
          <div className="relative shrink-0">
            <button
              onClick={() => toggleDropdown('age')}
              className={cn(
                "px-2.5 py-1 h-8 rounded-full text-xs font-bold border transition-all duration-150 flex items-center gap-1 whitespace-nowrap select-none",
                filters.ageRange 
                  ? "bg-primary/10 border-primary text-primary" 
                  : "bg-white border-border/80 text-muted-foreground hover:text-foreground hover:bg-[#FCF9F7]"
              )}
            >
              Age: {filters.ageRange ? `${filters.ageRange[0]}-${filters.ageRange[1]}` : '18-60'} <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
            </button>
            
            {activeDropdown === 'age' && (
              <div className="absolute top-9 left-0 w-64 bg-white border border-border/40 shadow-xl rounded-2xl p-4 z-50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Select Age Range</span>
                  <span className="text-xs text-primary font-bold">
                    {filters.ageRange ? `${filters.ageRange[0]} - ${filters.ageRange[1]} yrs` : '18 - 60 yrs'}
                  </span>
                </div>
                <Slider 
                  defaultValue={[18, 60]} 
                  max={60} 
                  min={18} 
                  step={1}
                  value={filters.ageRange || [18, 60]}
                  onValueChange={(val) => setFilter('ageRange', val as number[])}
                  className="py-2"
                />
              </div>
            )}
          </div>

          {/* Dropdown Pill: Sect */}
          <div className="relative shrink-0">
            <button
              onClick={() => toggleDropdown('sect')}
              className={cn(
                "px-2.5 py-1 h-8 rounded-full text-xs font-bold border transition-all duration-150 flex items-center gap-1 whitespace-nowrap select-none",
                filters.sect 
                  ? "bg-primary/10 border-primary text-primary" 
                  : "bg-white border-border/80 text-muted-foreground hover:text-foreground hover:bg-[#FCF9F7]"
              )}
            >
              Sect: {sectLabels[currentSect]} <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
            </button>

            {activeDropdown === 'sect' && (
              <div className="absolute top-9 left-0 w-48 bg-white border border-border/40 shadow-xl rounded-2xl p-2 z-50 space-y-1">
                {Object.keys(sectLabels).map((sect) => (
                  <button
                    key={sect}
                    onClick={() => {
                      setFilter('sect', sect === 'any' ? undefined : sect);
                      setActiveDropdown(null);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between hover:bg-[#FCF9F7]",
                      currentSect === sect ? "text-primary bg-primary/5" : "text-muted-foreground"
                    )}
                  >
                    {sectLabels[sect]}
                    {currentSect === sect && <Check className="h-3.5 w-3.5 text-primary" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dropdown Pill: Religious Practice */}
          <div className="relative shrink-0">
            <button
              onClick={() => toggleDropdown('practice')}
              className={cn(
                "px-2.5 py-1 h-8 rounded-full text-xs font-bold border transition-all duration-150 flex items-center gap-1 whitespace-nowrap select-none",
                filters.practice 
                  ? "bg-primary/10 border-primary text-primary" 
                  : "bg-white border-border/80 text-muted-foreground hover:text-foreground hover:bg-[#FCF9F7]"
              )}
            >
              Practice: {practiceLabels[currentPractice]} <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
            </button>

            {activeDropdown === 'practice' && (
              <div className="absolute top-9 left-0 w-52 bg-white border border-border/40 shadow-xl rounded-2xl p-2 z-50 space-y-1">
                {Object.keys(practiceLabels).map((practice) => (
                  <button
                    key={practice}
                    onClick={() => {
                      setFilter('practice', practice === 'any' ? undefined : practice);
                      setActiveDropdown(null);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between hover:bg-[#FCF9F7]",
                      currentPractice === practice ? "text-primary bg-primary/5" : "text-muted-foreground"
                    )}
                  >
                    {practiceLabels[practice]}
                    {currentPractice === practice && <Check className="h-3.5 w-3.5 text-primary" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dropdown Pill: Sort */}
          <div className="relative border-l border-border/40 pl-1.5 ml-0.5 shrink-0">
            <button
              onClick={() => toggleDropdown('sort')}
              className={cn(
                "px-2.5 py-1 h-8 rounded-full text-xs font-bold border transition-all duration-150 flex items-center gap-1 whitespace-nowrap select-none",
                filters.sortBy 
                  ? "bg-primary/15 border-primary text-primary" 
                  : "bg-white border-border/80 text-muted-foreground hover:text-foreground hover:bg-[#FCF9F7]"
              )}
            >
              Sort: {sortLabels[currentSort]} <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
            </button>

            {activeDropdown === 'sort' && (
              <div className="absolute top-9 left-0 w-52 bg-white border border-border/40 shadow-xl rounded-2xl p-2 z-50 space-y-1">
                {Object.keys(sortLabels).map((sort) => (
                  <button
                    key={sort}
                    onClick={() => {
                      setFilter('sortBy', sort === 'best' ? undefined : sort);
                      setActiveDropdown(null);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between hover:bg-[#FCF9F7]",
                      currentSort === sort ? "text-primary bg-primary/5" : "text-muted-foreground"
                    )}
                  >
                    {sortLabels[sort]}
                    {currentSort === sort && <Check className="h-3.5 w-3.5 text-primary" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Advanced Filters Button */}
          <Button 
            variant="outline"
            onClick={() => setIsMoreOpen(true)}
            className="rounded-full text-xs font-bold h-8 px-3 border-border/80 hover:bg-[#FCF9F7] bg-white gap-1.5 shrink-0 whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> More Filters
          </Button>

        </div>

        {/* RIGHT REGION: Reset Filters Button (Independent, far right alignment) */}
        <div className="ml-auto shrink-0">
          <Button 
            variant="ghost" 
            onClick={resetFilters}
            className="text-muted-foreground hover:text-foreground rounded-full text-xs font-bold h-8 px-2.5 gap-1.5 shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </Button>
        </div>
      </div>

      {/* 2. MOBILE COMPACT QUICK FILTER BAR (Single non-wrapping row) */}
      <div className="flex md:hidden items-center justify-between gap-1.5 overflow-x-auto py-1 scrollbar-none select-none">
        <button
          onClick={() => setFilter('verifiedOnly', !isVerified)}
          className={cn(
            "px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all flex items-center gap-1 shrink-0",
            isVerified ? "bg-emerald-500/10 border-emerald-500 text-emerald-700" : "bg-white border-border/80 text-muted-foreground"
          )}
        >
          Verified {isVerified && '✓'}
        </button>

        <button
          onClick={() => setFilter('premiumOnly', !isPremium)}
          className={cn(
            "px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all flex items-center gap-1 shrink-0",
            isPremium ? "bg-amber-500/10 border-amber-500 text-amber-700" : "bg-white border-border/80 text-muted-foreground"
          )}
        >
          Premium {isPremium && '✓'}
        </button>

        <button
          onClick={() => setFilter('onlineNow', !isOnline)}
          className={cn(
            "px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all flex items-center gap-1 shrink-0",
            isOnline ? "bg-primary/10 border-primary text-primary" : "bg-white border-border/80 text-muted-foreground"
          )}
        >
          Online
        </button>

        {/* Mobile Bottom Sheet Trigger Button */}
        <Button 
          onClick={() => setIsMoreOpen(true)}
          className="bg-primary text-white rounded-full text-[11px] font-bold h-7 px-3 gap-1 shrink-0 shadow-xs"
        >
          <SlidersHorizontal className="h-3 w-3" />
          <span>Filters ({activeFilterCount})</span>
        </Button>

        <Button 
          variant="ghost" 
          onClick={resetFilters}
          className="text-muted-foreground rounded-full text-[11px] font-bold h-7 px-2 shrink-0"
        >
          Reset
        </Button>
      </div>

      {/* Advanced Filters Dialog / Bottom Sheet Modal */}
      <Dialog open={isMoreOpen} onOpenChange={setIsMoreOpen}>
        <DialogContent className="max-w-md rounded-[32px] p-6 bg-white sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading font-black text-xl text-foreground flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-primary" /> Filter Options
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 py-3">
            {/* Age Range */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold text-foreground">Age Range</Label>
                <span className="text-xs text-primary font-bold">
                  {filters.ageRange ? `${filters.ageRange[0]} - ${filters.ageRange[1]} yrs` : '18 - 60 yrs'}
                </span>
              </div>
              <Slider 
                defaultValue={[18, 60]} 
                max={60} 
                min={18} 
                step={1}
                value={filters.ageRange || [18, 60]}
                onValueChange={(val) => setFilter('ageRange', val as number[])}
                className="py-2"
              />
            </div>

            {/* Sect Selector */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-foreground">Islamic Sect</Label>
              <div className="grid grid-cols-2 gap-2">
                {Object.keys(sectLabels).map((sect) => (
                  <button
                    key={sect}
                    onClick={() => setFilter('sect', sect === 'any' ? undefined : sect)}
                    className={cn(
                      "p-2.5 rounded-xl text-xs font-bold border text-left flex items-center justify-between",
                      currentSect === sect ? "bg-primary/10 border-primary text-primary" : "bg-white border-border/80 text-muted-foreground"
                    )}
                  >
                    {sectLabels[sect]}
                    {currentSect === sect && <Check className="h-3.5 w-3.5 text-primary" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Practice Selector */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-foreground">Religious Practice</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.keys(practiceLabels).map((practice) => (
                  <button
                    key={practice}
                    onClick={() => setFilter('practice', practice === 'any' ? undefined : practice)}
                    className={cn(
                      "p-2.5 rounded-xl text-xs font-bold border text-left flex items-center justify-between",
                      currentPractice === practice ? "bg-primary/10 border-primary text-primary" : "bg-white border-border/80 text-muted-foreground"
                    )}
                  >
                    {practiceLabels[practice]}
                    {currentPractice === practice && <Check className="h-3.5 w-3.5 text-primary" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Location Input */}
            <div className="space-y-2">
              <Label htmlFor="location-filter" className="text-xs font-bold text-foreground">Location (City or Country)</Label>
              <Input 
                key={filters.location || 'reset'}
                id="location-filter"
                defaultValue={filters.location || ''}
                onChange={(e) => setTempLocation(e.target.value)}
                placeholder="e.g. London, UK"
                className="rounded-xl border-border/80 h-10 text-xs"
              />
            </div>

            <div className="p-3.5 bg-[#FCF9F7] rounded-2xl border border-primary/5 flex gap-2.5">
              <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p className="text-[11px] text-muted-foreground leading-snug font-medium">
                Active parameters automatically refine the feed to show verified members matching your Deen preferences.
              </p>
            </div>
          </div>
          
          <DialogFooter className="flex gap-2 justify-end pt-2">
            <Button 
              variant="outline" 
              onClick={() => {
                resetFilters();
                setIsMoreOpen(false);
              }}
              className="rounded-full text-xs font-bold h-10 px-4 border-border/60 bg-white"
            >
              Reset All
            </Button>
            <Button onClick={handleApplyMoreFilters} className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold h-10 px-5">
              Apply Filters
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
