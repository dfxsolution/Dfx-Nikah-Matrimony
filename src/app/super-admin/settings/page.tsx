'use client';

import React from 'react';
import { Cog } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminSettingsPage() {
  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Cog className="h-5 w-5 text-amber-500" /> Global Platform Settings
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            System Maintenance Toggles, Global Privacy Defaults & Registration Constraints.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 max-w-2xl text-xs shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Global System Mode</h2>
        <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-200">System Maintenance Mode</span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Restricts storefront access to administrators only</p>
          </div>
          <Button size="sm" variant="outline" className="border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
            OFF
          </Button>
        </div>
      </div>
    </div>
  );
}
