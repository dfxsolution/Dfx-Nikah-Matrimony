'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Users, 
  ShieldCheck, 
  CheckSquare, 
  Heart, 
  CreditCard, 
  Crown, 
  LifeBuoy, 
  TrendingUp, 
  ArrowUpRight,
  Activity,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminBusinessDashboardPage() {
  const kpiCards = [
    {
      title: "Today's Registrations",
      value: '142',
      subtitle: '84 Male • 58 Female',
      trend: '+14% vs yesterday',
      icon: Users,
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-50 dark:bg-purple-500/10',
      borderColor: 'border-purple-200 dark:border-purple-500/20',
      href: '/admin/members',
    },
    {
      title: 'Pending Verification',
      value: '18',
      subtitle: 'Level 3 Govt ID & Liveness Queue',
      trend: 'Action needed',
      icon: ShieldCheck,
      color: 'text-teal-600 dark:text-teal-400',
      bgColor: 'bg-teal-50 dark:bg-teal-500/10',
      borderColor: 'border-teal-200 dark:border-teal-500/20',
      href: '/admin/verification',
    },
    {
      title: 'Pending Profile Approvals',
      value: '24',
      subtitle: '12 Photos • 8 Bios • 4 Docs',
      trend: 'Avg review: 12m',
      icon: CheckSquare,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-500/10',
      borderColor: 'border-amber-200 dark:border-amber-500/20',
      href: '/admin/profile-approvals',
    },
    {
      title: 'New Matches Made Today',
      value: '380',
      subtitle: '94% Compatibility Average',
      trend: '+22% match rate',
      icon: Heart,
      color: 'text-rose-600 dark:text-rose-400',
      bgColor: 'bg-rose-50 dark:bg-rose-500/10',
      borderColor: 'border-rose-200 dark:border-rose-500/20',
      href: '/admin/matches',
    },
    {
      title: 'MRR Revenue',
      value: '₹14,80,000',
      subtitle: 'Monthly Recurring Revenue',
      trend: '+18.2% this month',
      icon: CreditCard,
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
      borderColor: 'border-emerald-200 dark:border-emerald-500/20',
      href: '/admin/payments',
    },
    {
      title: 'Active Subscriptions',
      value: '1,420',
      subtitle: '920 Gold • 500 Platinum',
      trend: '84% renewal rate',
      icon: Crown,
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-500/10',
      borderColor: 'border-amber-200 dark:border-amber-500/20',
      href: '/admin/subscriptions',
    },
    {
      title: 'Open Support Tickets',
      value: '4',
      subtitle: 'SLA Response: 14 mins',
      trend: '98.4% resolution',
      icon: LifeBuoy,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-500/10',
      borderColor: 'border-blue-200 dark:border-blue-500/20',
      href: '/admin/support',
    },
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            Matrimony Business Command Dashboard
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Real-time Member Growth, Verification Queues, Match Operations & Revenue Analytics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/demo-data">
            <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" /> Demo Data Manager
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className={`p-4 rounded-xl border bg-white dark:bg-slate-900 hover:shadow-md dark:hover:bg-slate-800/80 transition-all space-y-3 group ${card.borderColor}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{card.title}</span>
                <div className={`p-2 rounded-lg ${card.bgColor} ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white font-heading">{card.value}</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{card.subtitle}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center">
                  <TrendingUp className="h-3 w-3 mr-1" /> {card.trend}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-purple-600 transition-colors" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Operations Quick Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Approval Queues summary */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-purple-600 dark:text-purple-400" /> Pending Operations Queue
            </h2>
            <Link href="/admin/profile-approvals" className="text-xs text-purple-600 dark:text-purple-400 hover:underline">
              View All Approvals &rarr;
            </Link>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-slate-200">Govt ID Verification #VD-9042</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">User: Tariq Mahmood • Passport Upload</div>
              </div>
              <Link href="/admin/verification">
                <Button size="sm" variant="outline" className="text-xs border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300">
                  Review ID
                </Button>
              </Link>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-slate-200">Profile Photo Approval #PA-1084</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">User: Fatima Zahra • Primary Photo Upload</div>
              </div>
              <Link href="/admin/profile-approvals">
                <Button size="sm" variant="outline" className="text-xs border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300">
                  Approve Photo
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Live Matrimonial Activity Feed */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Activity className="h-4 w-4 text-purple-600 dark:text-purple-400 animate-pulse" /> Live Activity Feed
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <div className="h-2 w-2 rounded-full bg-purple-500 mt-1.5 shrink-0" />
              <div>
                <p className="text-slate-800 dark:text-slate-200 font-medium">New Gold Subscription</p>
                <span className="text-[10px] text-slate-400 font-mono">2 mins ago • User #1094</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="h-2 w-2 rounded-full bg-teal-500 mt-1.5 shrink-0" />
              <div>
                <p className="text-slate-800 dark:text-slate-200 font-medium">Level 3 Identity Verified</p>
                <span className="text-[10px] text-slate-400 font-mono">14 mins ago • User #1042</span>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="h-2 w-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
              <div>
                <p className="text-slate-800 dark:text-slate-200 font-medium">Mutual Interest Expressed</p>
                <span className="text-[10px] text-slate-400 font-mono">28 mins ago • Match #304</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
