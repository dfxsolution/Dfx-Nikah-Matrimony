'use client';

import React from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminReportingPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Download className="h-5 w-5 text-emerald-400" /> Reporting & Enterprise Data Exports
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            CSV, Excel & PDF Data Export Generators for Users, Revenue, Verification & Analytics.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-400">
            <FileSpreadsheet className="h-5 w-5" />
            <h2 className="text-sm font-semibold text-white">User Registry Export</h2>
          </div>
          <p className="text-xs text-slate-400">Export active user profiles, verification levels, and signup metrics.</p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="text-xs border-slate-700">CSV</Button>
            <Button size="sm" variant="outline" className="text-xs border-slate-700">Excel</Button>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center gap-2 text-teal-400">
            <FileText className="h-5 w-5" />
            <h2 className="text-sm font-semibold text-white">Revenue Report Export</h2>
          </div>
          <p className="text-xs text-slate-400">Export MRR breakdown, transaction IDs, refunds, and tier analytics.</p>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="text-xs border-slate-700">PDF Report</Button>
            <Button size="sm" variant="outline" className="text-xs border-slate-700">CSV</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
