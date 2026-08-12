'use client';

import React from 'react';
import { Activity, Database, Server, HardDrive } from 'lucide-react';

export default function SuperAdminMonitoringPage() {
  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-amber-500" /> Platform Monitoring & Infrastructure
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            API Health, Database Connection Pools, Queue Status, Storage Usage & System Logs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 font-sans font-semibold">
            <span>API Health</span>
            <Activity className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">99.98%</div>
          <p className="text-[11px] text-slate-500 font-sans">200 OK responses</p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 font-sans font-semibold">
            <span>Database Health</span>
            <Database className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">Optimal</div>
          <p className="text-[11px] text-slate-500 font-sans">24 / 100 connections</p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 font-sans font-semibold">
            <span>Queue Status</span>
            <Server className="h-4 w-4 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">5 Active</div>
          <p className="text-[11px] text-slate-500 font-sans">0 backlog errors</p>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 font-sans font-semibold">
            <span>Storage Usage</span>
            <HardDrive className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">12.4 GB</div>
          <p className="text-[11px] text-slate-500 font-sans">Media storage bucket</p>
        </div>
      </div>
    </div>
  );
}
