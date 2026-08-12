'use client';

import React, { useState } from 'react';
import { SlidersHorizontal, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminFeatureFlagsPage() {
  const [flags, setFlags] = useState([
    { key: 'ENABLE_DIRECT_MESSAGING', name: 'Direct Messaging Feature', isEnabled: true, category: 'CORE' },
    { id: '2', key: 'ENABLE_ISLAMIC_GUIDANCE_HUB', name: 'Islamic Marriage Guidance Hub', isEnabled: true, category: 'CONTENT' },
    { id: '3', key: 'ENABLE_AI_RECOMMENDATIONS', name: 'AI Value & Compatibility Matcher', isEnabled: true, category: 'MATCHING' },
    { id: '4', key: 'ENABLE_GOVT_VERIFICATION', name: 'Level 3 Identity Verification Flow', isEnabled: true, category: 'SECURITY' },
    { id: '5', key: 'ENABLE_NIKAH_SERVICES', name: 'Nikah Officiant Directory', isEnabled: true, category: 'SERVICES' },
  ]);

  const toggleFlag = (key: string) => {
    setFlags((prev) =>
      prev.map((f) => (f.key === key ? { ...f, isEnabled: !f.isEnabled } : f))
    );
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-amber-500" /> Platform Feature Flags
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            System-wide Feature Toggles: Real-time Module Enablement & Gradual Rollouts.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {flags.map((flag) => (
          <div key={flag.key} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shadow-sm">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                {flag.name}
                <span className="font-mono text-[10px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded">
                  {flag.key}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Category: {flag.category}</p>
            </div>
            <Button
              size="sm"
              variant={flag.isEnabled ? 'default' : 'outline'}
              onClick={() => toggleFlag(flag.key)}
              className={flag.isEnabled ? 'bg-amber-600 hover:bg-amber-500 text-white text-xs' : 'text-xs border-slate-200 dark:border-slate-800'}
            >
              {flag.isEnabled ? <><Check className="h-3.5 w-3.5 mr-1" /> ENABLED</> : 'DISABLED'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
