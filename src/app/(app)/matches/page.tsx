'use client';

import React, { useState } from 'react';
import { MatchesLayout } from '@/components/shared/layouts/MatchesLayout';
import { MatchFeed } from '@/features/matches/components/feed/MatchFeed';
import { FilterSidebar } from '@/features/matches/components/filters/FilterSidebar';
import { SectionHeader } from '@/components/shared/NikahComponentSystem';
import { Sparkles, X as XIcon, ShieldCheck } from 'lucide-react';


export default function MatchesPage() {
  const [isAiOpen, setIsAiOpen] = useState(false);

  return (
    <MatchesLayout>
      <div className="space-y-2.5">
        
        {/* 1. Flagship Compact Header welcome */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div>
            <h1 className="font-heading font-black text-xl sm:text-2xl text-foreground tracking-tight">Recommended For You</h1>
            <p className="text-xs text-muted-foreground font-medium">1,247 compatible profiles selected using your partner preferences.</p>
          </div>
        </div>

        {/* 2. Redesigned Horizontal Filter Bar (Natural Document Flow - Non-Sticky) */}
        <div className="bg-[#FCF9F7]/98 backdrop-blur-md -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-1.5 border-b border-border/20 shadow-xs">
          <FilterSidebar />
        </div>

        {/* 3. Quick Stats summary */}
        <div className="flex flex-wrap items-center gap-x-2 text-[10.5px] font-bold text-muted-foreground select-none py-0.5">
          <span>1,247 Matches</span>
          <span className="text-border/80">•</span>
          <span className="text-primary font-black">94% Average Compatibility</span>
          <span className="text-border/60">•</span>
          <span className="text-emerald-600 font-semibold">128 Verified Profiles</span>
          <span className="text-border/60">•</span>
          <span>12 New Today</span>
        </div>

        {/* 4. Flagship Matches Feed */}
        <MatchFeed />
      </div>

      {/* 5. Floating AI Assistant Widget (Subtle, non-distracting) */}
      <button
        onClick={() => setIsAiOpen(true)}
        className="fixed bottom-8 right-8 z-40 h-12 w-12 rounded-full bg-white border border-primary/20 text-primary shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center hover:scale-105 active:scale-95 group"
        aria-label="Open AI Match Assistant"
      >
        <Sparkles className="h-5 w-5 group-hover:scale-110 transition-transform duration-200" />
      </button>

      {/* 6. AI Match Assistant Drawer Panel Overlay */}
      {isAiOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden select-none">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/35 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
            onClick={() => setIsAiOpen(false)}
          />
          
          {/* Slider content */}
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl p-6 flex flex-col justify-between border-l border-border/20 animate-in slide-in-from-right duration-300">
              
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border/10 pb-4">
                  <h3 className="font-heading font-black text-lg text-foreground flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" /> AI Match Assistant
                  </h3>
                  <button 
                    onClick={() => setIsAiOpen(false)}
                    className="h-8 w-8 rounded-full hover:bg-[#FCF9F7] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <XIcon className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Personalized breakdown section */}
                <div className="space-y-3">
                  <h4 className="font-heading font-bold text-xs text-muted-foreground uppercase tracking-wider">Why was this profile recommended?</h4>
                  <div className="bg-[#FCF9F7] p-5 rounded-2xl border border-primary/5 space-y-3.5">
                    <p className="text-xs text-primary font-bold">Personalized Compatibility Match</p>
                    <ul className="space-y-2 text-xs text-muted-foreground font-semibold">
                      <li className="flex items-center gap-2 text-foreground font-semibold">
                        <span className="text-emerald-500 font-black">✓</span> Same religious practice (Sunni)
                      </li>
                      <li className="flex items-center gap-2 text-foreground font-semibold">
                        <span className="text-emerald-500 font-black">✓</span> Matching age preference (24 - 30 yrs)
                      </li>
                      <li className="flex items-center gap-2 text-foreground font-semibold">
                        <span className="text-emerald-500 font-black">✓</span> Compatible education background
                      </li>
                      <li className="flex items-center gap-2 text-foreground font-semibold">
                        <span className="text-emerald-500 font-black">✓</span> Similar family values index
                      </li>
                      <li className="flex items-center gap-2 text-foreground font-semibold">
                        <span className="text-emerald-500 font-black">✓</span> Preferred location (London matched)
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Verification explanation section */}
                <div className="space-y-3">
                  <h4 className="font-heading font-bold text-xs text-muted-foreground uppercase tracking-wider">Verification Standards</h4>
                  <div className="bg-emerald-500/[0.03] p-4 rounded-2xl border border-emerald-500/10 flex gap-3">
                    <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      All profiles on DFX Nikah are hand-verified. Look for the green badge representing identity and background check completion.
                    </p>
                  </div>
                </div>
              </div>

              {/* Matrimonial Tip footer */}
              <div className="border-t border-border/10 pt-4 space-y-2">
                <span className="text-[10px] font-bold text-primary block uppercase tracking-wider">Matrimonial Tip of the Day</span>
                <p className="text-[11px] text-muted-foreground italic font-medium">
                  &quot;Be honest about your expectations early in the conversation to build trust.&quot;
                </p>
              </div>

            </div>
          </div>
        </div>
      )}
    </MatchesLayout>
  );
}
