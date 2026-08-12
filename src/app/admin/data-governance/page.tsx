'use client';

import React from 'react';
import { Database, Trash2, Clock, ShieldAlert, Archive } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminDataGovernancePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Database className="h-5 w-5 text-emerald-400" /> Data Governance & Lifecycle Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Data Retention Rules, Automated Archival Schedules, Document Expiration & Media Cleanup.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-400" /> Data Retention Policies
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Govt Verification Doc Retention</span>
                <p className="text-[11px] text-slate-400">Purge ID documents after review completion</p>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-1 rounded">
                90 Days
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Inactive Account Archival</span>
                <p className="text-[11px] text-slate-400">Archive accounts inactive over threshold</p>
              </div>
              <span className="text-xs font-mono text-teal-400 font-semibold bg-teal-500/10 px-2 py-1 rounded">
                12 Months
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Immutable Audit Log Retention</span>
                <p className="text-[11px] text-slate-400">Persist compliance & admin event trail</p>
              </div>
              <span className="text-xs font-mono text-amber-400 font-semibold bg-amber-500/10 px-2 py-1 rounded">
                7 Years
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" /> Legal Hold & Permanent Deletion
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Global Legal Hold</span>
                <p className="text-[11px] text-slate-400">Suspend automated purges for active investigations</p>
              </div>
              <Button variant="outline" size="sm" className="text-xs border-slate-700">
                DISABLED
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Orphaned Media Asset Cleanup</span>
                <p className="text-[11px] text-slate-400">Run automated garbage collection on S3</p>
              </div>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
                <Trash2 className="h-3.5 w-3.5 mr-1" /> Run Cleanup
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
