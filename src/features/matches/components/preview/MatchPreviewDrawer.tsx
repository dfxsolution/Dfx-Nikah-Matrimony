'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MatchProfile } from '@/features/matches-core/types';
import { X, MapPin, Briefcase, GraduationCap, Heart } from 'lucide-react';
import { SafeImage as Image } from '@/components/ui/safe-image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface MatchPreviewDrawerProps {
  profile: MatchProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onInterest: (id: string) => void;
}

export function MatchPreviewDrawer({ profile, isOpen, onClose, onInterest }: MatchPreviewDrawerProps) {
  
  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && profile && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full md:w-[500px] lg:w-[600px] bg-background shadow-2xl z-[101] overflow-y-auto flex flex-col"
          >
            {/* Cover Photo Area */}
            <div className="relative h-64 w-full bg-muted">
              <Image 
                src={profile.photos[0] || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&q=80&w=400&h=600'}
                alt={profile.name}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-black/40" />
              
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={onClose}
                className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md"
              >
                <X className="h-5 w-5" />
              </Button>

              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex gap-2 mb-3">
                  {profile.isPremium && <Badge className="bg-amber-500 text-black border-0">Premium</Badge>}
                  {profile.isVerified && <Badge className="bg-emerald-500 text-white border-0">Verified</Badge>}
                </div>
                <h2 className="text-4xl font-bold font-heading text-foreground drop-shadow-md">
                  {profile.name}, {profile.age}
                </h2>
                <div className="flex items-center gap-4 mt-2 text-foreground/90 font-medium">
                  <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {profile.location.city}, {profile.location.country}</span>
                </div>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 p-6 space-y-8">
              
              {/* Compatibility Highlights */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Compatibility</p>
                  <p className="text-2xl font-bold text-primary">{profile.compatibilityScore}% Match</p>
                </div>
                <div className="p-4 rounded-xl bg-muted border border-border">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Sect & Practice</p>
                  <p className="font-semibold">{profile.sect} • {profile.religiousPractice}</p>
                </div>
              </div>

              {/* About Sections */}
              <section className="space-y-3">
                <h3 className="text-lg font-semibold font-heading flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-muted-foreground" /> Profession
                </h3>
                <p className="text-muted-foreground">{profile.profession}</p>
              </section>

              <section className="space-y-3">
                <h3 className="text-lg font-semibold font-heading flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-muted-foreground" /> Education
                </h3>
                <p className="text-muted-foreground">{profile.education}</p>
              </section>

              {profile.mutualInterests && profile.mutualInterests.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-lg font-semibold font-heading">Mutual Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {profile.mutualInterests.map(interest => (
                      <Badge key={interest} variant="secondary" className="px-3 py-1 text-sm font-normal">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}
              
              {/* Spacer for bottom action bar */}
              <div className="h-24" /> 
            </div>

            {/* Sticky Action Bar */}
            <div className="sticky bottom-0 p-4 bg-background/80 backdrop-blur-xl border-t border-border flex gap-3">
               <Button 
                 variant="outline" 
                 className="flex-1 py-6 text-lg rounded-xl hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30"
                 onClick={onClose}
               >
                 Pass
               </Button>
               <Button 
                 className="flex-1 py-6 text-lg rounded-xl bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-premium"
                 onClick={() => {
                   onInterest(profile.id);
                   onClose();
                 }}
               >
                 <Heart className="h-5 w-5 mr-2" /> Connect
               </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
