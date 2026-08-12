'use client';

import React from 'react';
import { BarChart3, FileSpreadsheet, FileText, TrendingUp, Users, ShieldCheck, Heart, CreditCard, LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { exportToCsv } from '@/lib/utils/exportCsv';

export default function AdminReportsPage() {
  const reportCards = [
    { id: 'registration', title: 'Registration Report', desc: 'Daily, weekly & monthly signups by gender and region.', icon: Users, color: 'text-purple-600 dark:text-purple-400' },
    { id: 'revenue', title: 'Revenue Report', desc: 'MRR breakdown, gateway transaction logs & refund rates.', icon: CreditCard, color: 'text-teal-600 dark:text-teal-400' },
    { id: 'subscription', title: 'Subscription Report', desc: 'Gold & Platinum upgrades, renewals & churn statistics.', icon: TrendingUp, color: 'text-amber-600 dark:text-amber-400' },
    { id: 'match', title: 'Match Report', desc: 'Match rates, compatibility scores & mutual interest metrics.', icon: Heart, color: 'text-rose-600 dark:text-rose-400' },
    { id: 'verification', title: 'Verification Report', desc: 'Level 1-3 approval rates, rejection reasons & processing time.', icon: ShieldCheck, color: 'text-blue-600 dark:text-blue-400' },
    { id: 'activity', title: 'Member Activity Report', desc: 'Daily active users (DAU), active sessions & search queries.', icon: BarChart3, color: 'text-purple-600 dark:text-purple-400' },
    { id: 'support', title: 'Support Analytics Report', desc: 'Ticket resolution time, SLA compliance & escalation logs.', icon: LifeBuoy, color: 'text-amber-600 dark:text-amber-400' },
    { id: 'marketing', title: 'Marketing Analytics Report', desc: 'Campaign open rates, click-through rates & coupon usage.', icon: FileText, color: 'text-teal-600 dark:text-teal-400' },
  ];

  const handleExport = (title: string) => {
    const mockReportData = [
      { Metric: 'Total Volume', Value: '14,200', Change: '+18.4%', Date: new Date().toISOString().split('T')[0] },
      { Metric: 'Active Conversion Rate', Value: '94.2%', Change: '+4.1%', Date: new Date().toISOString().split('T')[0] },
    ];
    exportToCsv(title, mockReportData);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Matrimony Business Reports & Analytics
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Downloadable Business Intelligence: Registrations, Revenue, Subscriptions, Matches & Verification.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportCards.map((r) => {
          const Icon = r.icon;
          return (
            <div key={r.title} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-xl space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`h-5 w-5 ${r.color}`} />
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">{r.title}</h2>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{r.desc}</p>
              <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button size="sm" variant="outline" onClick={() => handleExport(r.title)} className="text-xs border-slate-200 dark:border-slate-800">
                  <FileSpreadsheet className="h-3.5 w-3.5 mr-1" /> Export CSV
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleExport(`${r.title}_Excel`)} className="text-xs border-slate-200 dark:border-slate-800">
                  <FileText className="h-3.5 w-3.5 mr-1" /> Export Excel
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
