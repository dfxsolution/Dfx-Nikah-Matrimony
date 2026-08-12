'use client';

import React from 'react';
import { ShieldCheck, FileCheck, UserX, Download, Scale } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminCompliancePage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Scale className="h-5 w-5 text-emerald-400" /> Data Privacy & Legal Compliance Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Consent Records, GDPR/Privacy Requests, Account Deletion Queue & Terms Versioning.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Privacy Requests</span>
            <FileCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">0 Pending</div>
          <p className="text-[11px] text-slate-500">Data export & consent inquiries</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Account Deletion Queue</span>
            <UserX className="h-4 w-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white">1 Scheduled</div>
          <p className="text-[11px] text-slate-500">30-day grace period soft delete</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Terms & Privacy Version</span>
            <ShieldCheck className="h-4 w-4 text-teal-400" />
          </div>
          <div className="text-2xl font-bold text-white">v3.2 Active</div>
          <p className="text-[11px] text-slate-500">Published Jan 2026</p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading">
          Recent Privacy & GDPR Consent Audit Stream
        </h2>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-200">Consent Verified — User #1029</div>
              <div className="text-[11px] text-slate-400 font-mono">
                Accepted Terms v3.2 & Privacy Policy on Signup • IP 127.0.0.1
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              AUDITED
            </span>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-200">Data Archive Export Request — User #841</div>
              <div className="text-[11px] text-slate-400 font-mono">
                Generated encrypted ZIP containing profile metadata & message history
              </div>
            </div>
            <Button size="sm" variant="outline" className="text-xs border-slate-700">
              <Download className="h-3.5 w-3.5 mr-1" /> Download Archive
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
