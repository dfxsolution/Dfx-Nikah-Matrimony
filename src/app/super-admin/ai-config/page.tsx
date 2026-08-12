'use client';

import React, { useState } from 'react';
import { Brain, Sliders, ShieldAlert, Save, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminAIConfigPage() {
  const [saved, setSaved] = useState(false);
  const [weights, setWeights] = useState({
    religiosity: 30,
    location: 20,
    age: 20,
    education: 15,
    lifestyle: 15,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Brain className="h-5 w-5 text-teal-600 dark:text-teal-400" /> AI Match & Moderation Strategy
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Match Compatibility Rules, Profile Ranking Boosts, Fraud Detection & AI Conversation Moderation.
          </p>
        </div>
        <Button size="sm" onClick={handleSave} className="bg-teal-600 hover:bg-teal-500 text-xs text-white">
          {saved ? <><Check className="h-3.5 w-3.5 mr-1" /> Saved Strategy</> : <><Save className="h-3.5 w-3.5 mr-1" /> Save AI Strategy</>}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        {/* Match Compatibility Weights */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading flex items-center gap-2">
            <Sliders className="h-4 w-4 text-teal-600 dark:text-teal-400" /> Match Compatibility Weights
          </h2>
          <div className="space-y-3">
            {Object.entries(weights).map(([key, val]) => (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-slate-700 dark:text-slate-300 font-semibold uppercase">
                  <span>{key} Weight</span>
                  <span className="text-teal-600 dark:text-teal-400 font-mono">{val}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={val}
                  onChange={(e) => setWeights({ ...weights, [key]: Number(e.target.value) })}
                  className="w-full accent-teal-500 bg-slate-200 dark:bg-slate-800 h-2 rounded cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Safety & Fraud Detection */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-500" /> AI Moderation & Fraud Detection
          </h2>
          <div className="space-y-3">
            <div className="p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Contact Number Extraction Intercept</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Auto-flag contact numbers written in words or symbols</p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                ACTIVE (94% CONF)
              </span>
            </div>

            <div className="p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Duplicate Profile Auto-Merge</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Flag identical photo/phone registrations</p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                REVIEW QUEUE
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
