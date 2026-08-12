'use client';

import React, { useState } from 'react';
import { LifeBuoy, CheckCircle2, Clock, Download, Check, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportToCsv } from '@/lib/utils/exportCsv';

export default function AdminSupportCenterPage() {
  const [tickets, setTickets] = useState([
    { id: 'T-2041', subject: 'Photo Upload Verification Query', memberName: 'Zaid Rahman', priority: 'NORMAL', status: 'OPEN', agent: 'Tariq', createdAt: '2026-08-08' },
    { id: 'T-2042', subject: 'Upgrade to Gold Billing Inquiry', memberName: 'Fatima Al-Hassan', priority: 'HIGH', status: 'OPEN', agent: 'Ayesha', createdAt: '2026-08-08' },
    { id: 'T-2043', subject: 'Mahram Contact Gate Assistance', memberName: 'Aisha Siddiqui', priority: 'URGENT', status: 'RESOLVED', agent: 'Tariq', createdAt: '2026-08-07' },
  ]);

  const [resolvedId, setResolvedId] = useState<string | null>(null);

  const handleResolve = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: 'RESOLVED' } : t))
    );
    setResolvedId(id);
    setTimeout(() => setResolvedId(null), 2500);
  };

  const handleExport = () => {
    exportToCsv('support_tickets', tickets as Record<string, unknown>[]);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <LifeBuoy className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Customer Support & CRM Helpdesk
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Support Tickets, SLA Performance Tracking, Agent Assignments & Resolution Workflows.
          </p>
        </div>
        <Button size="sm" onClick={handleExport} variant="outline" className="text-xs border-slate-200 dark:border-slate-800">
          <Download className="h-3.5 w-3.5 mr-1.5" /> Export Tickets CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Open Tickets</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-heading">2 Pending</div>
          <p className="text-[11px] text-slate-500">Average SLA response time: 14 mins</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">SLA Compliance</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white font-heading">98.4%</div>
          <p className="text-[11px] text-slate-500">Tickets resolved within 2 hours</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading border-b border-slate-100 dark:border-slate-800 pb-3">
          Support Ticket Backlog ({tickets.length})
        </h2>

        <div className="space-y-3 text-xs">
          {tickets.map((t) => (
            <div key={t.id} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">{t.id} — {t.subject}</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  User: {t.memberName} • Agent: {t.agent} • Priority: {t.priority}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    t.status === 'RESOLVED'
                      ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                  }`}
                >
                  {t.status}
                </span>

                {t.status === 'OPEN' && (
                  <Button
                    size="sm"
                    onClick={() => handleResolve(t.id)}
                    className="text-xs bg-purple-600 hover:bg-purple-500 text-white"
                  >
                    {resolvedId === t.id ? <><Check className="h-3.5 w-3.5 mr-1" /> Resolved</> : <><MessageSquare className="h-3.5 w-3.5 mr-1" /> Reply & Resolve</>}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
