'use client';

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, X, MapPin, Briefcase, ShieldCheck } from 'lucide-react';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { motion } from 'framer-motion';

import { MatchProfile } from '@/features/matches-core/types';

interface MatchCardProps {
  profile: MatchProfile;
  variant?: 'grid' | 'list' | 'compact' | 'stack';
  onInterest?: (id: string) => void;
  onSkip?: (id: string) => void;
  onView?: (id: string) => void;
}

export function MatchCard({ profile, onInterest, onSkip, onView }: MatchCardProps) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.015 }}
      transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
      className="group relative cursor-pointer"
      onClick={() => onView?.(profile.id)}
    >
      <Card className="relative overflow-hidden aspect-[4/5] w-full rounded-[32px] border border-border/20 shadow-md hover:shadow-xl transition-all duration-300 bg-muted">
        
        {/* Full Bleed Image Surface */}
        <Image 
          src={profile.photos[0] || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&q=80'} 
          alt={profile.name} 
          fill
          className="object-cover object-top transition-transform duration-500 group-hover:scale-103" 
        />
        
        {/* Dark Linear Bottom Gradient Overlay for typography legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent pointer-events-none" />
        
        {/* TOP BADGES OVERLAY (Absolute) */}
        <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
          {profile.isPremium && (
            <Badge className="bg-gradient-to-r from-amber-500 to-amber-300 text-black font-extrabold border-0 px-2.5 py-0.5 shadow-sm text-[9px] uppercase tracking-wider rounded-full">
              Premium
            </Badge>
          )}
          {profile.compatibilityScore && (
            <Badge className="bg-white/20 backdrop-blur-md text-white border border-white/10 font-bold px-2.5 py-0.5 rounded-full text-[9px]">
              {profile.compatibilityScore}% Match
            </Badge>
          )}
        </div>
        
        <div className="absolute top-4 right-4 z-10">
          {profile.isVerified && (
            <Badge className="bg-emerald-500 text-white font-bold border-0 px-2.5 py-0.5 flex items-center gap-1 shadow-sm rounded-full text-[9px] uppercase tracking-wider">
              <ShieldCheck className="h-3 w-3" /> Verified
            </Badge>
          )}
        </div>

        {/* BOTTOM INFO OVERLAY (Absolute bottom, on dark linear gradient) */}
        <div className="absolute bottom-0 left-0 w-full p-6 text-white flex flex-col justify-end min-h-[50%] select-none">
          
          <div className="space-y-1.5 pb-16">
            {/* isOnline dot removed — backend always returns isOnline:false
                today (no presence tracking exists yet), so this indicator
                would be permanently, misleadingly dark. */}
            <h3 className="text-xl sm:text-2xl font-black font-heading flex items-center gap-2 drop-shadow-xs">
              {profile.name}, {profile.age}
            </h3>
            
            {/* Single-line location & profession details (No wrapping) */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/90 font-medium">
              <span className="flex items-center gap-1 max-w-[130px] truncate">
                <MapPin className="h-3.5 w-3.5 opacity-80 text-primary shrink-0" /> 
                {profile.location.city}
              </span>
              <span className="h-1 w-1 rounded-full bg-white/40 shrink-0 hidden sm:inline" />
              <span className="flex items-center gap-1 max-w-[150px] truncate">
                <Briefcase className="h-3.5 w-3.5 opacity-80 text-primary shrink-0" /> 
                {profile.profession}
              </span>
            </div>

            {/* Premium Compatibility Glass Badges */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              <span className="bg-white/15 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-full text-[9px] font-bold border border-white/5 uppercase tracking-wider">
                {profile.sect}
              </span>
              {profile.religiousPractice && (
                <span className="bg-white/15 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-full text-[9px] font-bold border border-white/5 uppercase tracking-wider">
                  {profile.religiousPractice}
                </span>
              )}
            </div>
          </div>
        </div>


        {/* FLOATING ACTION BUTTONS (Overlaying bottom center of the photo with z-10 layering below sticky bar) */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 bg-black/25 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/10 shadow-lg select-none">
          <Button 
            size="icon"
            className="h-10 w-10 rounded-full bg-white/95 backdrop-blur-xs border border-border/10 text-muted-foreground hover:bg-destructive hover:text-white hover:border-destructive hover:scale-110 active:scale-95 transition-all shadow-md flex items-center justify-center shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onSkip?.(profile.id);
            }}
            aria-label="Pass Profile"
          >
            <X className="h-4.5 w-4.5" />
          </Button>

          {/* Connect Action Button */}
          <Button 
            size="icon"
            className="h-10 w-10 rounded-full bg-primary border border-primary/20 text-white hover:bg-primary/95 hover:scale-110 active:scale-95 transition-all shadow-lg flex items-center justify-center shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onInterest?.(profile.id);
            }}
            aria-label="Like Profile"
          >
            <Heart className="h-4.5 w-4.5 fill-current" />
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
