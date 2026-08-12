'use client';

import React from 'react';
import { Brain, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminAIConfigPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Brain className="h-5 w-5 text-emerald-400" /> AI Strategy & Matching Configuration
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Cold Start Rules, Profile Boost Parameters, Premium Match Boosts & Explainability Rules.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" /> AI Strategy Parameters
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Cold Start Boost</span>
                <p className="text-[11px] text-slate-400">Boost new profiles in recommendations for first 7 days</p>
              </div>
              <Button size="sm" className="bg-emerald-600 text-xs">ENABLED</Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Verified Profile Priority Boost</span>
                <p className="text-[11px] text-slate-400">Increase ranking weight for Level 3 verified users</p>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                +30% Weight
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
