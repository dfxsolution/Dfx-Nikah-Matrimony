'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Lock, Star, ChevronRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export function ProfileCompletionWidget({ score = 85 }: { score?: number }) {
  return (
    <Card className="bg-primary/5 border-primary/20 shadow-sm relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute -right-6 -top-6 h-24 w-24 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
      
      <CardContent className="p-6 relative z-10">
        <h3 className="font-heading font-bold text-lg mb-1">Profile Completion</h3>
        <div className="flex items-end gap-2 mb-4">
          <span className="text-3xl font-bold text-primary">{score}%</span>
          <span className="text-sm text-muted-foreground mb-1">completed</span>
        </div>
        
        {/* Custom Progress Bar */}
        <div className="h-2 w-full bg-primary/10 rounded-full overflow-hidden mb-4">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${score}%` }}
          />
        </div>

        <ul className="space-y-2 mb-6">
          <li className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Basic Info
          </li>
          <li className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Photos (2/3)
          </li>
          <li className="flex items-center gap-2 text-sm text-foreground font-medium">
            <div className="h-4 w-4 rounded-full border-2 border-primary" /> Identity Verification
          </li>
        </ul>

        <Button className="w-full bg-primary text-primary-foreground hover:opacity-90">
          Complete Profile
        </Button>
      </CardContent>
    </Card>
  );
}

export function SafetyTrustWidget() {
  return (
    <Card className="shadow-sm border-border">
      <CardHeader className="pb-3 border-b border-border/50">
        <CardTitle className="text-sm font-heading flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-500" /> Safety & Trust
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4 text-sm text-muted-foreground">
        <p>
          We employ strict moderation and AI to ensure all profiles are genuine. 
          Never share financial information or passwords with anyone.
        </p>
        <div className="flex gap-2 items-center text-foreground font-medium cursor-pointer hover:text-primary transition-colors">
          <Lock className="h-4 w-4" /> Read our safety guidelines <ChevronRight className="h-4 w-4 ml-auto" />
        </div>
      </CardContent>
    </Card>
  );
}

export function PremiumMembershipWidget() {
  return (
    <Card className="bg-gradient-to-br from-amber-500/10 to-amber-700/10 border-amber-500/30 shadow-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4">
        <Star className="h-12 w-12 text-amber-500/20 group-hover:scale-110 transition-transform duration-500" />
      </div>
      <CardContent className="p-6 relative z-10">
        <Badge className="bg-gradient-to-r from-amber-500 to-amber-400 text-black border-0 mb-3 hover:from-amber-400 hover:to-amber-300">
          DFX Premium
        </Badge>
        <h3 className="font-heading font-bold text-lg mb-2">Upgrade Your Journey</h3>
        <p className="text-sm text-muted-foreground mb-4 pr-6">
          See who liked you, send unlimited messages, and unlock advanced AI matchmaking filters.
        </p>
        <Link href="/premium">
          <Button variant="outline" className="w-full border-amber-500/50 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10">
            View Plans
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// Ensure Badge is imported if missing or locally defined if needed.
// Importing locally to avoid missing import errors for the snippet.
function Badge({ className, children, ...props }: { className?: string, children?: React.ReactNode, [key: string]: unknown }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${className}`} {...props}>
      {children}
    </span>
  );
}
