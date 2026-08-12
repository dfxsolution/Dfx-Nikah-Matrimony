'use client';

import React from 'react';
import { Database, Download, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminBackupsPage() {
  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="h-5 w-5 text-amber-500" /> Platform Snapshot & Backup Archive
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Manual & Automated Encrypted Archives: System Configurations, Themes, Master Data & Audit Logs.
          </p>
        </div>
        <Button size="sm" className="bg-amber-600 hover:bg-amber-500 text-xs text-white">
          <RefreshCcw className="h-3.5 w-3.5 mr-1" /> Create Immediate Snapshot
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Recent System Archives</h2>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-900 dark:text-slate-200">Full System Snapshot Archive #1042</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                Created Today 04:00 AM • Size: 24.8 MB • Encrypted AES-256
              </div>
            </div>
            <Button size="sm" variant="outline" className="text-xs border-slate-200 dark:border-slate-800">
              <Download className="h-3.5 w-3.5 mr-1" /> Download
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
