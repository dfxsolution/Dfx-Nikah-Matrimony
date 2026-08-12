'use client';

import React from 'react';
import { useDesignSystemStore } from '@/stores/designSystem.store';
import { Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminDesignSystemPage() {
  const { tokens, updateTokens } = useDesignSystemStore();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-400" /> Design System Governance Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Spacing Scales, Border Radii, Shadow Tokens, Animation Speeds & Component Presets.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white font-heading">Component Tokens & Styles</h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Border Radius Token</span>
                <p className="text-[11px] text-slate-400">Current preset: {tokens.borderRadius}</p>
              </div>
              <select
                value={tokens.borderRadius}
                onChange={(e) => updateTokens({ borderRadius: e.target.value as 'sm' | 'md' | 'lg' | 'xl' | 'full' })}
                className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-emerald-400 focus:outline-none"
              >
                <option value="sm">Small (sm)</option>
                <option value="md">Medium (md)</option>
                <option value="lg">Large (lg)</option>
                <option value="xl">Extra Large (xl)</option>
                <option value="full">Pill / Full</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Card Elevation Style</span>
                <p className="text-[11px] text-slate-400">Current preset: {tokens.cardStyle}</p>
              </div>
              <select
                value={tokens.cardStyle}
                onChange={(e) => updateTokens({ cardStyle: e.target.value as 'bordered' | 'elevated' | 'glassmorphic' })}
                className="bg-slate-800 border border-slate-700 rounded px-2.5 py-1 text-xs text-emerald-400 focus:outline-none"
              >
                <option value="bordered">Bordered</option>
                <option value="elevated">Elevated Shadow</option>
                <option value="glassmorphic">Glassmorphic Blur</option>
              </select>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
