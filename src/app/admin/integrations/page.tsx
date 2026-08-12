'use client';

import React from 'react';
import { Plug, Key, ShieldCheck, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminIntegrationsPage() {
  const integrations = [
    { name: 'Stripe Gateway', type: 'Payment', status: 'ACTIVE', keyEnding: '...8a2b' },
    { name: 'Razorpay Gateway', type: 'Payment', status: 'ACTIVE', keyEnding: '...90f1' },
    { name: 'Twilio SMS', type: 'SMS Gateway', status: 'ACTIVE', keyEnding: '...3d7e' },
    { name: 'SendGrid SMTP', type: 'Email', status: 'ACTIVE', keyEnding: '...1b9c' },
    { name: 'Sumsub ID Verification', type: 'Identity verification', status: 'INACTIVE', keyEnding: '—' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Plug className="h-5 w-5 text-emerald-400" /> API Integration & Webhooks
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            API Keys, Webhooks, Client Secrets, and Service Provider Adapters.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {integrations.map((item) => (
          <div key={item.name} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <div className="font-semibold text-white flex items-center gap-2">
                {item.name}
                <span className="font-mono text-[10px] bg-slate-900 border border-slate-700 text-slate-400 px-1.5 py-0.5 rounded">
                  {item.type}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">
                API Key: {item.keyEnding}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                item.status === 'ACTIVE'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
              }`}>
                {item.status}
              </span>
              <Button size="sm" variant="ghost" className="text-xs text-slate-400 hover:text-white">
                <Key className="h-3.5 w-3.5 mr-1" /> Configure
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
