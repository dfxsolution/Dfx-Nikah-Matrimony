'use client';

import React from 'react';
import { CreditCard, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminPaymentGatewaysPage() {
  const gateways = [
    { name: 'Razorpay Gateway (India / Global)', keyEnd: '...90f1', status: 'ACTIVE' },
    { name: 'Stripe Gateway (International)', keyEnd: '...8a2b', status: 'ACTIVE' },
  ];

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-amber-500" /> Payment Gateway Configurations
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            API Keys, Webhook Secret Keys, and Payment Adapter Integrations (Super Admin).
          </p>
        </div>
      </div>

      <div className="space-y-3 text-xs">
        {gateways.map((g) => (
          <div key={g.name} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">{g.name}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">Secret Key: {g.keyEnd}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                {g.status}
              </span>
              <Button size="sm" variant="outline" className="text-xs border-slate-200 dark:border-slate-800">
                <Key className="h-3.5 w-3.5 mr-1" /> Configure Keys
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
