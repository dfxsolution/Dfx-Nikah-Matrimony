'use client';

import React from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle, Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminTrustSafetyPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-emerald-400" /> Trust & Safety Chat Moderation Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated Flagged Messages, Contact Info Exchange Violations & User Abuse Reports.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400" /> Flagged Contact Info Exchange Violations (1)
        </h2>

        <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">Sender: User #1042 → Recipient: User #2091</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
              HIGH CONFIDENCE (94%)
            </span>
          </div>
          <div className="p-3 rounded bg-slate-950 font-mono text-slate-300 border border-slate-800">
            &quot;Hey call me on my personal phone zero nine eight seven...&quot;
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button size="sm" variant="outline" className="text-xs border-slate-700">
              <CheckCircle className="h-3.5 w-3.5 mr-1" /> Dismiss Flag
            </Button>
            <Button size="sm" variant="destructive" className="text-xs bg-rose-600 hover:bg-rose-500">
              <Ban className="h-3.5 w-3.5 mr-1" /> Issue Warning / Suspend
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
