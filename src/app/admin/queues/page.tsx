'use client';

import React from 'react';
import { Layers, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminJobQueuePage() {
  const queues = [
    { name: 'Notification Queue', pending: 0, completed: 1420, failed: 0 },
    { name: 'Email Queue', pending: 2, completed: 890, failed: 0 },
    { name: 'SMS Queue', pending: 0, completed: 310, failed: 0 },
    { name: 'Verification Processing Queue', pending: 1, completed: 42, failed: 0 },
    { name: 'Image Optimization Queue', pending: 0, completed: 2100, failed: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-400" /> Job Queue & Asynchronous Processing
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Status Visibility for Notification, Email, SMS, Verification & Image Optimization Queues.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {queues.map((q) => (
          <div key={q.name} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <div className="font-semibold text-white">{q.name}</div>
              <div className="text-[11px] text-slate-400 font-mono">
                Pending: {q.pending} • Completed: {q.completed} • Failed: {q.failed}
              </div>
            </div>
            <Button size="sm" variant="outline" className="text-xs border-slate-700">
              <RotateCcw className="h-3.5 w-3.5 mr-1" /> Retry Dead Letter
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
