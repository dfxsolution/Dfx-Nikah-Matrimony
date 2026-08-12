'use client';

import React from 'react';
import { Layers, Rocket, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminReleasePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Rocket className="h-5 w-5 text-emerald-400" /> Platform Release & Deployment Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Draft → Review → Approved → Published → Rollback Release Pipeline for Theme, CMS & Workflows.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
          <Layers className="h-4 w-4 text-emerald-400" /> Active Platform Release Pipeline
        </h2>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-200">Release v2.4.0 — Production Active</div>
              <div className="text-[11px] text-slate-400">
                Scope: White-Label Theme Engine, Multi-Tenant Support, Master Data Management
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                PUBLISHED
              </span>
              <Button size="sm" variant="outline" className="text-xs border-slate-700">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-400" /> Active
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
