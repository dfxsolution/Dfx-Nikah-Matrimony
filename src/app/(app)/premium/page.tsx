'use client';

import React, { useState } from 'react';
import { SectionHeader } from '@/components/shared/NikahComponentSystem';
import { 
  Check, 
  Star, 
  Sparkles, 
  CheckCircle2,
  X
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';

export default function PremiumPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const plans = [
    {
      id: "standard",
      name: "Essential",
      price: "Free",
      period: "forever",
      desc: "A dignified starting point to explore verified Muslim singles.",
      popular: false,
      badge: "Standard Tier",
      features: [
        { name: "Daily Compatibility Recommendations", included: true },
        { name: "Send Standard Likes", included: true },
        { name: "Basic Filters (Age, Location)", included: true },
        { name: "View Who Liked You", included: false },
        { name: "Stealth Photo Privacy Control", included: false },
        { name: "AI Value & Deen Analysis", included: false },
        { name: "Priority Support & ID Verification", included: false }
      ]
    },
    {
      id: "gold",
      name: "Gold Member",
      price: "$19.99",
      period: "per month",
      desc: "Unlock complete premium matchmaking & direct messaging.",
      popular: true,
      badge: "Most Popular",
      features: [
        { name: "Daily Compatibility Recommendations", included: true },
        { name: "Send Unlimited Likes & Messages", included: true },
        { name: "Advanced Filters (Sect & Deen)", included: true },
        { name: "View Who Liked You", included: true },
        { name: "Stealth Photo Privacy Control", included: true },
        { name: "AI Value & Deen Analysis", included: true },
        { name: "Priority Support & ID Verification", included: true }
      ]
    }
  ];

  const handleSubscribe = (planId: string) => {
    if (planId === 'gold') {
      setSelectedPlan(planId);
    }
  };

  const confirmSubscription = () => {
    setIsSubscribed(true);
    setSelectedPlan(null);
  };

  return (
    <div className="space-y-4 pb-8 w-full max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <SectionHeader 
            badge="Matrimonial Membership"
            title="DFX Premium Gold"
            description="Accelerate your marriage search with luxury features designed for intentional Muslim connections."
          />
        </div>

        {isSubscribed && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 shrink-0">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Active Gold Membership</span>
          </div>
        )}
      </div>

      {/* Plans layout — responsive grid, grows naturally when more plans are added */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-5 items-stretch">
        {plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={`bg-white rounded-[32px] overflow-hidden flex flex-col justify-between transition-all duration-300 relative ${
              plan.popular 
                ? 'border-2 border-primary shadow-xl ring-4 ring-primary/5' 
                : 'border border-border/40 shadow-xs hover:shadow-md'
            }`}
          >
            {/* Integrated Header Banner */}
            {plan.popular ? (
              <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-black py-2 px-4 text-center font-extrabold text-[11px] uppercase tracking-widest flex items-center justify-center gap-1.5 shadow-xs">
                <Star className="h-3.5 w-3.5 fill-current" /> {plan.badge}
              </div>
            ) : (
              <div className="bg-muted/30 py-2 px-4 text-center font-bold text-[11px] uppercase tracking-widest text-muted-foreground border-b border-border/20">
                {plan.badge}
              </div>
            )}

            {/* Card content — tighter internal spacing */}
            <CardContent className="p-5 sm:p-6 space-y-4 flex-1">
              {/* Plan name + description */}
              <div className="space-y-1">
                <h3 className="font-heading text-2xl font-black text-foreground">{plan.name}</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">{plan.desc}</p>
              </div>

              {/* Price */}
              <div className="flex items-baseline border-b border-border/20 pb-4">
                <span className="text-4xl sm:text-5xl font-black font-heading text-foreground">{plan.price}</span>
                <span className="text-muted-foreground text-xs font-semibold ml-2">{plan.period}</span>
              </div>

              {/* Feature list */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold text-foreground uppercase tracking-wider block">Included Capabilities:</span>
                <ul className="space-y-2.5">
                  {plan.features.map((feat, fidx) => (
                    <li key={fidx} className="flex items-center gap-2.5 text-xs leading-normal">
                      {feat.included ? (
                        <div className="h-4.5 w-4.5 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0">
                          <Check className="h-3 w-3 stroke-[3px]" />
                        </div>
                      ) : (
                        <div className="h-4.5 w-4.5 rounded-full bg-muted flex items-center justify-center text-muted-foreground/40 shrink-0">
                          <X className="h-3 w-3 stroke-[2px]" />
                        </div>
                      )}
                      <span className={feat.included ? 'text-foreground font-semibold' : 'text-muted-foreground/60'}>
                        {feat.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>

            {/* CTA Button */}
            <div className="px-5 py-4 sm:px-6 bg-[#FCF9F7] border-t border-border/30">
              <Button 
                onClick={() => handleSubscribe(plan.id)}
                disabled={plan.id === 'standard' || (isSubscribed && plan.id === 'gold')}
                className={`w-full rounded-full text-xs font-bold h-10 transition-all ${
                  plan.popular 
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400 hover:opacity-95 text-black shadow-md hover:scale-101' 
                    : 'bg-white border-border/60 hover:bg-muted text-foreground'
                }`}
              >
                {isSubscribed && plan.id === 'gold' 
                  ? 'Current Plan (Gold Active)' 
                  : plan.popular 
                    ? 'Upgrade to Gold' 
                    : 'Current Plan (Free)'
                }
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Subscription Confirmation Dialog */}
      <Dialog open={selectedPlan === 'gold'} onOpenChange={() => setSelectedPlan(null)}>
        <DialogContent className="max-w-md rounded-[32px] p-6 bg-white">
          <DialogHeader className="text-center space-y-3">
            <div className="mx-auto h-14 w-14 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Sparkles className="h-7 w-7 fill-current" />
            </div>
            <DialogTitle className="font-heading font-black text-2xl text-foreground">
              Confirm Gold Membership
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Unlock unlimited direct messaging, Deen compatibility analysis, and stealth photo privacy for $19.99/mo.
            </DialogDescription>
          </DialogHeader>

          <div className="bg-[#FCF9F7] p-4 rounded-2xl border border-amber-500/10 space-y-2 text-xs my-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-foreground">Plan</span>
              <span className="font-extrabold text-amber-600">Gold Member ($19.99/mo)</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Cancellation</span>
              <span>Cancel Anytime in Settings</span>
            </div>
          </div>

          <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2.5 w-full">
            <Button variant="outline" onClick={() => setSelectedPlan(null)} className="w-full rounded-full text-xs font-bold h-11 border-border/60">
              Cancel
            </Button>
            <Button onClick={confirmSubscription} className="w-full bg-gradient-to-r from-amber-500 to-amber-400 text-black font-bold text-xs rounded-full h-11 shadow-md">
              Confirm & Subscribe
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
