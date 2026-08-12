'use client';

import React from 'react';
import { Clock, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminSchedulerPage() {
  const jobs = [
    { name: 'Daily Recommendation Engine Refresh', cron: '0 0 * * *', lastRun: 'Today 00:00 AM', nextRun: 'Tomorrow 00:00 AM', status: 'ACTIVE' },
    { name: 'Interest Expiration Cleanup', cron: '0 2 * * *', lastRun: 'Today 02:00 AM', nextRun: 'Tomorrow 02:00 AM', status: 'ACTIVE' },
    { name: 'Verification Expiration Check', cron: '0 3 * * *', lastRun: 'Today 03:00 AM', nextRun: 'Tomorrow 03:00 AM', status: 'ACTIVE' },
    { name: 'Analytics Aggregation Job', cron: '0 * * * *', lastRun: '15 mins ago', nextRun: 'In 45 mins', status: 'ACTIVE' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Clock className="h-5 w-5 text-emerald-400" /> Scheduled Jobs & Cron Manager
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated Cron Jobs: Recommendations Refresh, Expirations, Analytics Aggregation & Health Checks.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {jobs.map((j) => (
          <div key={j.name} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <div className="font-semibold text-white flex items-center gap-2">
                {j.name}
                <span className="font-mono text-[10px] bg-slate-900 border border-slate-700 text-teal-400 px-1.5 py-0.5 rounded">
                  {j.cron}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">
                Last Run: {j.lastRun} • Next Run: {j.nextRun}
              </div>
            </div>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
              <Play className="h-3.5 w-3.5 mr-1" /> Run Now
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
