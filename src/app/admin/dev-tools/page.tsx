'use client';

import React from 'react';
import { useAdminStore } from '@/stores/admin.store';
import { Terminal, Database, RotateCcw, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminDevToolsPage() {
  const activeRole = useAdminStore((state) => state.activeRole);
  const isSuper = activeRole === 'SUPER_ADMIN';

  if (!isSuper) {
    return (
      <div className="p-8 text-center bg-slate-950 border border-slate-800 rounded-xl space-y-4">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto" />
        <h2 className="text-sm font-bold text-white">Access Restricted</h2>
        <p className="text-xs text-slate-400">
          Only SUPER_ADMIN roles in development or staging sandboxes may access Developer Seeding Tools.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Terminal className="h-5 w-5 text-emerald-400" /> Developer Tools & Seeding Control
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate Mock Users, Reset Zustand Stores & Simulate Feature Rollouts (SUPER_ADMIN Dev Mode).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-400" /> Database Seeding & Mock Data
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Seed Verification Queue</span>
                <p className="text-[11px] text-slate-400">Generate 5 pending selfie + Govt ID uploads</p>
              </div>
              <Button size="sm" className="bg-emerald-600 text-xs">Generate Queue</Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Reset System Store States</span>
                <p className="text-[11px] text-slate-400">Wipe local storage and return stores to seed default</p>
              </div>
              <Button size="sm" variant="outline" className="text-xs border-slate-700">
                <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset Stores
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
