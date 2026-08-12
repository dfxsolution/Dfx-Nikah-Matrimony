'use client';

import React from 'react';
import { Crown, Check, Sparkles, Plus, CreditCard, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminSubscriptionsPage() {
  const plans = [
    {
      id: 'free',
      name: 'FREE TIER',
      price: '₹0 / mo',
      subscribers: '46,870 Active',
      features: ['Create Profile', 'Basic Search Filters', 'View Public Bios', 'Send Standard Interest'],
      color: 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900',
    },
    {
      id: 'gold',
      name: 'GOLD PLAN',
      price: '₹1,499 / mo',
      subscribers: '920 Active',
      features: ['Unlimited Interests', 'Direct Messaging Gate', 'View Verified Photos', 'Level 3 Identity Badge', 'Priority Match Ranking'],
      color: 'border-yellow-300 dark:border-yellow-500/40 bg-yellow-50/30 dark:bg-yellow-950/10',
      badge: 'POPULAR',
    },
    {
      id: 'platinum',
      name: 'PLATINUM VIP',
      price: '₹2,999 / mo',
      subscribers: '500 Active',
      features: ['Dedicated Matchmaker Assistant', 'Wali Assisted Messaging', 'Unrestricted Photo Access', 'Featured Profile Placement', 'Direct Call Verification'],
      color: 'border-amber-400 dark:border-amber-500/50 bg-amber-50/40 dark:bg-amber-950/20',
      badge: 'VIP MATRIMONY',
    },
  ];

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Crown className="h-5 w-5 text-amber-500" /> Subscription Plans & Feature Limits
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Free, Gold & Platinum Pricing Tiers, Active Subscriber Distribution & Revenue Limits.
          </p>
        </div>
        <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
          <Plus className="h-3.5 w-3.5 mr-1.5" /> Add New Tier
        </Button>
      </div>

      {/* Subscription Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`p-6 rounded-2xl border ${plan.color} shadow-sm space-y-5 flex flex-col justify-between relative`}
          >
            {plan.badge && (
              <span className="absolute top-4 right-4 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500 text-white font-mono uppercase">
                {plan.badge}
              </span>
            )}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{plan.name}</span>
              <div className="text-2xl font-bold text-slate-900 dark:text-white font-heading">{plan.price}</div>
              <div className="flex items-center gap-1.5 text-xs text-purple-700 dark:text-purple-400 font-mono font-semibold">
                <Users className="h-3.5 w-3.5" /> {plan.subscribers}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <Button size="sm" variant="outline" className="w-full text-xs border-slate-200 dark:border-slate-800">
                Edit Pricing & Features
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
