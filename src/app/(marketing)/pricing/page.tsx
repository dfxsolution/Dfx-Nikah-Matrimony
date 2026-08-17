'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check, X, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useSubscriptionPlans } from '@/features/subscription/hooks/useSubscriptionQueries';
import { SubscriptionPlan, BillingCycle } from '@/features/subscription/api/subscriptionApi';

/** GET /subscriptions/plans (SUB.001) now returns priceQuarterly too (Stage 12B) — all three cycles are real, API-sourced values. */
const CYCLES: { value: BillingCycle; label: string; suffix: string }[] = [
  { value: 'MONTHLY', label: 'Monthly', suffix: '/mo' },
  { value: 'QUARTERLY', label: 'Quarterly', suffix: '/qtr' },
  { value: 'YEARLY', label: 'Yearly', suffix: '/yr' },
];

function formatPrice(amount: number | null): string {
  if (amount === null || amount === 0) return 'Free';
  return `₹${amount.toLocaleString('en-IN')}`;
}

function priceForCycle(plan: SubscriptionPlan, cycle: BillingCycle): number | null {
  if (cycle === 'YEARLY') return plan.priceYearly;
  if (cycle === 'QUARTERLY') return plan.priceQuarterly;
  return plan.priceMonthly;
}

/** Presentational copy only — describes real capability flags/features returned by the API, not invented pricing. */
function planCopy(name: string): { desc: string; features: string[]; btnText: string; badge: string | null } {
  if (name === 'PLATINUM') {
    return {
      desc: 'Bespoke matchmaking support with priority placement.',
      features: ['Everything in Gold', 'Profile boost', 'Priority support'],
      btnText: 'Explore Platinum Plan',
      badge: 'Bespoke',
    };
  }
  if (name === 'GOLD') {
    return {
      desc: 'Full messaging access and detailed Deen compatibility filters.',
      features: ['Unlimited interests', 'Direct messaging', 'See who viewed you'],
      btnText: 'Get Started Now',
      badge: 'Most Popular',
    };
  }
  return {
    desc: 'A dignified starting point to explore verified Muslim singles.',
    features: ['Browse compatible matches', 'Limited daily interests', 'Basic religious & location filters'],
    btnText: 'Create Free Profile',
    badge: null,
  };
}

export default function PricingPage() {
  const { data: plans, isLoading } = useSubscriptionPlans();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('MONTHLY');

  const gold = plans?.find((p) => p.name === 'GOLD');
  const platinum = plans?.find((p) => p.name === 'PLATINUM');

  return (
    <div className="bg-[#fcf9f8] min-h-screen py-16 w-full max-w-[1440px] mx-auto px-6 lg:px-8 xl:px-10 space-y-24">

      {/* Page Header */}
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <span className="text-primary font-bold text-xs uppercase tracking-widest bg-primary/10 px-4 py-1.5 rounded-full inline-block">
          Transparent Pricing • No Hidden Fees
        </span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-black text-foreground tracking-tight leading-tight">
          Membership Plans Designed for Dignity
        </h1>
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          Choose the membership tier that fits your matrimonial journey. Upgrade anytime as you build intentional connections.
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading plans…
        </div>
      )}

      {!isLoading && plans && (
        <>
          {/* Billing cycle toggle — prices always read from the API for the selected cycle, never computed here. */}
          <div className="flex justify-center">
            <div className="inline-flex bg-muted/40 rounded-full p-1 border border-border/30">
              {CYCLES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setBillingCycle(c.value)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                    billingCycle === c.value ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-6xl mx-auto">
            {plans.map((plan) => {
              const isFree = plan.name === 'FREE';
              const isPopular = plan.name === 'GOLD';
              const copy = planCopy(plan.name);
              const cycleSuffix = CYCLES.find((c) => c.value === billingCycle)?.suffix ?? '/mo';

              return (
                <div
                  key={plan.id}
                  className={`bg-white rounded-[36px] p-8 lg:p-10 border flex flex-col justify-between relative transition-all duration-300 ${
                    isPopular
                      ? 'border-primary border-2 shadow-xl scale-102 z-10'
                      : 'border-border/40 shadow-xs hover:shadow-md'
                  }`}
                >
                  {copy.badge && (
                    <span className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] font-bold uppercase tracking-widest px-4 py-1.5 rounded-full ${
                      isPopular ? 'bg-primary text-white shadow-md' : 'bg-amber-500 text-black shadow-sm'
                    }`}>
                      {copy.badge}
                    </span>
                  )}

                  <div className="space-y-6">
                    <div>
                      <h3 className="font-heading text-2xl font-black text-foreground">
                        {plan.name === 'FREE' ? 'Essential' : plan.name === 'PLATINUM' ? 'Gold Matchmaker' : 'Premium'}
                      </h3>
                      <p className="text-muted-foreground text-xs mt-2 leading-relaxed">{copy.desc}</p>
                    </div>

                    <div className="flex items-baseline border-b border-border/20 pb-6">
                      <span className="text-5xl font-black font-heading text-foreground">
                        {formatPrice(priceForCycle(plan, billingCycle))}
                      </span>
                      {!isFree && <span className="text-muted-foreground text-sm font-semibold ml-1">{cycleSuffix}</span>}
                    </div>

                    <div className="space-y-3.5 pt-2">
                      <span className="text-[11px] font-bold text-foreground uppercase tracking-wider block">Included Features:</span>
                      <ul className="space-y-3">
                        {copy.features.map((f, i) => (
                          <li key={i} className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                            <div className="h-5 w-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                              <Check className="h-3.5 w-3.5" />
                            </div>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 pt-4">
                    <Link href={isFree ? '/auth/register' : '/premium'} className="block">
                      <Button
                        className={`w-full rounded-full py-6 text-xs font-bold transition-all ${
                          isPopular
                            ? 'bg-primary text-white shadow-lg hover:scale-102'
                            : 'bg-white hover:bg-muted border border-border/60 text-foreground'
                        }`}
                      >
                        {isFree ? 'Create Free Profile' : copy.btnText}
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detailed Comparison Table */}
          <div className="space-y-8 bg-white p-8 lg:p-12 rounded-[36px] border border-border/30 shadow-xs max-w-6xl mx-auto">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl md:text-3xl font-heading font-black text-foreground">
                Detailed Feature Comparison
              </h2>
              <p className="text-muted-foreground text-sm">
                Compare all features across Essential Free, Premium, and Gold Matchmaker tiers.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[650px]">
                <thead>
                  <tr className="border-b border-border/30">
                    <th className="py-4 px-4 font-heading font-bold text-sm text-foreground w-2/5">Feature</th>
                    <th className="py-4 px-4 font-heading font-bold text-sm text-foreground text-center w-1/5">Essential (Free)</th>
                    <th className="py-4 px-4 font-heading font-bold text-sm text-primary text-center w-1/5">
                      Premium ({formatPrice(gold ? priceForCycle(gold, billingCycle) : null)}{CYCLES.find((c) => c.value === billingCycle)?.suffix})
                    </th>
                    <th className="py-4 px-4 font-heading font-bold text-sm text-amber-600 text-center w-1/5">
                      Gold ({formatPrice(platinum ? priceForCycle(platinum, billingCycle) : null)}{CYCLES.find((c) => c.value === billingCycle)?.suffix})
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {FEATURE_MATRIX.map((section, sIdx) => (
                    <React.Fragment key={sIdx}>
                      <tr className="bg-[#FCF9F7]">
                        <td colSpan={4} className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-primary">
                          {section.category}
                        </td>
                      </tr>
                      {section.items.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-border/10 hover:bg-muted/30 transition-colors text-xs">
                          <td className="py-3.5 px-4 font-medium text-foreground">{row.name}</td>
                          <td className="py-3.5 px-4 text-center">
                            {typeof row.free === 'boolean' ? (
                              row.free ? <Check className="h-4 w-4 text-emerald-600 mx-auto" /> : <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                            ) : (
                              <span className="font-semibold text-muted-foreground">{row.free}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            {typeof row.premium === 'boolean' ? (
                              row.premium ? <Check className="h-4 w-4 text-emerald-600 mx-auto" /> : <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                            ) : (
                              <span className="font-bold text-primary">{row.premium}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            {typeof row.gold === 'boolean' ? (
                              row.gold ? <Check className="h-4 w-4 text-emerald-600 mx-auto" /> : <X className="h-4 w-4 text-muted-foreground/40 mx-auto" />
                            ) : (
                              <span className="font-bold text-amber-600">{row.gold}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Feature-matrix descriptive copy only — not pricing data, unaffected by the API integration.
const FEATURE_MATRIX = [
  {
    category: 'Profile & Discovery',
    items: [
      { name: 'Verified Profile Badge', free: true, premium: true, gold: true },
      { name: 'Browse Match Feed', free: true, premium: true, gold: true },
      { name: 'Daily AI Recommendations', free: '5/day', premium: 'Unlimited', gold: 'Priority Unlimited' },
      { name: 'Featured Profile Placement', free: false, premium: false, gold: true },
    ],
  },
  {
    category: 'Communication & Messaging',
    items: [
      { name: 'Send Interest / Likes', free: '3/day', premium: 'Unlimited', gold: 'Unlimited' },
      { name: 'Direct Instant Messaging', free: false, premium: true, gold: true },
      { name: 'Read Receipts for Chat', free: false, premium: true, gold: true },
    ],
  },
  {
    category: 'Islamic Values & Privacy',
    items: [
      { name: 'Basic Filters (Age, Location)', free: true, premium: true, gold: true },
      { name: 'Advanced Filters (Sect, Deen Practice)', free: false, premium: true, gold: true },
      { name: 'Stealth Photo Privacy Controls', free: false, premium: true, gold: true },
      { name: 'Wali / Family CC Involvement', free: false, premium: true, gold: true },
    ],
  },
  {
    category: 'Bespoke Assistance',
    items: [
      { name: 'Dedicated Matchmaking Advisor', free: false, premium: false, gold: true },
      { name: 'Personalized Compatibility Report', free: false, premium: false, gold: true },
      { name: 'VIP Customer Support', free: false, premium: true, gold: true },
    ],
  },
];
