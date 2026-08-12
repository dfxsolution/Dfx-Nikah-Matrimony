'use client';

import React from 'react';
import { RefreshCw, ShieldCheck, Database, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminDisasterRecoveryPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-emerald-400" /> Business Continuity & Disaster Recovery
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            System Restore Points, Recovery Validation, Master Data Backup & Emergency Recovery Checks.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
          <Database className="h-4 w-4 text-emerald-400" /> System Recovery Restore Snapshots
        </h2>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-200">Daily Automated Full System Snapshot</div>
              <div className="text-[11px] text-slate-400 font-mono">
                Created: Today at 04:00 AM • Scope: MDM, Theme, Workflows, Security Policies
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                VALIDATED
              </span>
              <Button size="sm" variant="outline" className="text-xs border-slate-700">
                Restore Point
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-teal-400" /> Operational Recovery Validation Checklist
        </h2>

        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle className="h-4 w-4 text-emerald-400" /> Master Data Repositories integrity verified
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle className="h-4 w-4 text-emerald-400" /> Theme & Branding CSS variables synced to Storefront
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle className="h-4 w-4 text-emerald-400" /> Tenant Isolation Context validated across subdomains
          </div>
        </div>
      </div>
    </div>
  );
}
