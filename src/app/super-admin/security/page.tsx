'use client';

import React from 'react';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SuperAdminSecurityPage() {
  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="h-5 w-5 text-amber-500" /> Security Policies & Access Controls
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Global MFA Rules, Failed Login Lockouts, Session Duration & Trusted IP Whitelists.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 max-w-2xl text-xs shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">Authentication Security Policies</h2>
        <div className="space-y-3">
          <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-200">Enforce Admin MFA</span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Require 2FA authenticator for all Admin & Super Admin logins</p>
            </div>
            <Button size="sm" className="bg-amber-600 hover:bg-amber-500 text-white text-xs">
              ENABLED
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
