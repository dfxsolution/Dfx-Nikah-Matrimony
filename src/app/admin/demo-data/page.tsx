'use client';

import React, { useState } from 'react';
import { Sparkles, Users, Heart, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminDemoDataManagerPage() {
  const [logs, setLogs] = useState<string[]>([]);

  const handleGenerate = (label: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [`[${time}] Generated ${label} successfully into memory store`, ...prev]);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Demo Data Manager & Profile Generator
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Generate Realistic Members, Matches, Testimonials, Conversations & Success Stories for Demonstrations and Testing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-xl space-y-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading flex items-center gap-2">
            <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" /> Member & Profile Generators
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">50 Male Matrimonial Profiles</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Generates 50 single male profiles with realistic bios and criteria</p>
              </div>
              <Button size="sm" onClick={() => handleGenerate('50 Male Profiles')} className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                Generate
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">50 Female Matrimonial Profiles</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Generates 50 single female profiles with privacy defaults</p>
              </div>
              <Button size="sm" onClick={() => handleGenerate('50 Female Profiles')} className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                Generate
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Gold & Platinum Premium Members</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Generates 20 subscribers with active premium badges</p>
              </div>
              <Button size="sm" onClick={() => handleGenerate('Premium Members')} className="bg-amber-600 hover:bg-amber-500 text-white text-xs">
                Generate
              </Button>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-xl space-y-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading flex items-center gap-2">
            <Heart className="h-4 w-4 text-rose-500" /> Story, Match & Chat Generators
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Success Stories & Testimonials</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Generates 6 couple stories with photos for the storefront</p>
              </div>
              <Button size="sm" onClick={() => handleGenerate('Success Stories & Testimonials')} className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                Generate
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Generator Activity Log */}
      {logs.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2 text-xs font-mono shadow-sm">
          <span className="text-slate-500 dark:text-slate-400 font-semibold block uppercase text-[10px]">Generation Activity Log</span>
          <div className="space-y-1">
            {logs.map((log, i) => (
              <div key={i} className="text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
