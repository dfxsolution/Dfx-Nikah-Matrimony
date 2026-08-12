'use client';

import React from 'react';
import { Bell, Mail, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminNotificationPreferencesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Bell className="h-5 w-5 text-emerald-400" /> Global Notification Preferences
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            System-Wide Channel Defaults: Email, SMS, Push Notifications & User Overrides Control.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading">Channel Enablement Rules</h2>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-emerald-400" />
              <div>
                <span className="font-semibold text-slate-200">Global Email Notifications</span>
                <p className="text-[11px] text-slate-400">Send transactional & match notification emails</p>
              </div>
            </div>
            <Button size="sm" className="bg-emerald-600 text-xs">ENABLED</Button>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageSquare className="h-4 w-4 text-teal-400" />
              <div>
                <span className="font-semibold text-slate-200">Global SMS Alerts</span>
                <p className="text-[11px] text-slate-400">Send OTPs and urgent verification updates via SMS</p>
              </div>
            </div>
            <Button size="sm" className="bg-emerald-600 text-xs">ENABLED</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
