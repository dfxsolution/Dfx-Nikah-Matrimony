'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, ShieldCheck, Heart, Lock, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionName?: string; // e.g. "Like Profile", "Send Message", "View Complete Profile"
}

export function AuthModal({ isOpen, onClose, actionName = "Connect with Matches" }: AuthModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md rounded-[36px] p-8 bg-white border border-border/30 shadow-2xl overflow-hidden select-none">
        
        {/* Decorative ambient background blur */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

        <DialogHeader className="text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-3xl bg-gradient-to-tr from-primary to-amber-500 text-white flex items-center justify-center shadow-lg">
            <Sparkles className="h-7 w-7" />
          </div>

          <DialogTitle className="font-heading font-black text-2xl text-foreground">
            Sign In to {actionName}
          </DialogTitle>

          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Create a free verified account or sign in to interact with matches, send likes, and start intentional conversations.
          </DialogDescription>
        </DialogHeader>

        {/* Value Prop Badges */}
        <div className="my-6 bg-[#FCF9F7] p-4 rounded-2xl border border-primary/5 space-y-2 text-xs">
          <div className="flex items-center gap-2.5 text-foreground font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>100% Manually Verified Profiles</span>
          </div>
          <div className="flex items-center gap-2.5 text-foreground font-semibold">
            <Heart className="h-4 w-4 text-primary shrink-0 fill-current" />
            <span>Shariah Compliant & Dignified</span>
          </div>
          <div className="flex items-center gap-2.5 text-foreground font-semibold">
            <Lock className="h-4 w-4 text-amber-600 shrink-0" />
            <span>Stealth Photo & Absolute Privacy Controls</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link href="/auth/register" onClick={onClose} className="block">
            <Button className="w-full bg-primary hover:bg-primary/95 text-white font-bold text-xs rounded-full h-12 shadow-md hover:scale-101 transition-all">
              Create Free Account <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </Link>

          <Link href="/auth/login" onClick={onClose} className="block">
            <Button variant="outline" className="w-full bg-white hover:bg-muted text-foreground border-border/80 font-bold text-xs rounded-full h-12">
              Already have an account? Sign In
            </Button>
          </Link>
        </div>

      </DialogContent>
    </Dialog>
  );
}
