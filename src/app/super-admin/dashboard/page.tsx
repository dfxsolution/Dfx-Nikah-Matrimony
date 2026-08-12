'use client';

import React from 'react';
import Link from 'next/link';
import { Crown, Activity, Palette, BookOpen, Brain, Lock, Database, Server } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminDashboardPage() {
  return (
    <div className="space-y-8 font-sans">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Crown className="h-6 w-6 text-amber-500" /> Super Admin Platform Control
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Global White Label Studio, Islamic Configurations, AI Match Strategy, Security & Observability.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="p-2 rounded bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center gap-1.5 font-bold">
            <Activity className="h-3.5 w-3.5 animate-pulse text-amber-500" /> Platform Operational v2.4.0
          </span>
        </div>
      </div>

      {/* System Health Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold">
            <span>API Latency</span>
            <Activity className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">42 ms</div>
          <p className="text-[11px] text-slate-500 font-sans">P99 response time &lt; 100ms</p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold">
            <span>Database Connections</span>
            <Database className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">24 / 100</div>
          <p className="text-[11px] text-slate-500 font-sans">Connection pool healthy</p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold">
            <span>Active Worker Queues</span>
            <Server className="h-4 w-4 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono">5 Queues</div>
          <p className="text-[11px] text-slate-500 font-sans">0 Dead-letter errors</p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold">
            <span>Security Status</span>
            <Lock className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">SECURE</div>
          <p className="text-[11px] text-slate-500 font-sans">MFA & Rate-limits active</p>
        </div>
      </div>

      {/* Primary Platform Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <Palette className="h-5 w-5" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">White Label Studio</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Manage Brand Themes, Fonts, Button Styles, Card Tokens, Email Branding & Publish Releases.
          </p>
          <Link href="/super-admin/white-label" className="inline-block pt-2">
            <Button size="sm" className="bg-amber-600 hover:bg-amber-500 text-white text-xs">
              Open White Label Studio &rarr;
            </Button>
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
            <BookOpen className="h-5 w-5" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">Islamic Configuration</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Configure Nikah rules, Mahram rules, Sects, Privacy rules, Age limits & Islamic Calendar parameters.
          </p>
          <Link href="/super-admin/islamic-config" className="inline-block pt-2">
            <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
              Manage Islamic Rules &rarr;
            </Button>
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
            <Brain className="h-5 w-5" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white font-heading">AI Match Configuration</h2>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Configure Match Compatibility rules, Profile Ranking boosts, Fraud Detection & AI Moderation thresholds.
          </p>
          <Link href="/super-admin/ai-config" className="inline-block pt-2">
            <Button size="sm" className="bg-teal-600 hover:bg-teal-500 text-white text-xs">
              Configure AI Strategy &rarr;
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
