'use client';

import React from 'react';
import { Mail, MessageSquare, Bell, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminCommunicationCenterPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Mail className="h-5 w-5 text-emerald-400" /> Communication Center & Campaigns
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Email & SMS Templates, Broadcast Messaging, Push Notifications & Campaign Previews.
          </p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
          <Send className="h-3.5 w-3.5 mr-1" /> New Broadcast Campaign
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Email Templates</span>
            <Mail className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white">12 Active</div>
          <p className="text-[11px] text-slate-500">Welcome, Match Alerts, Verification</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">SMS Templates</span>
            <MessageSquare className="h-4 w-4 text-teal-400" />
          </div>
          <div className="text-2xl font-bold text-white">6 Active</div>
          <p className="text-[11px] text-slate-500">OTP, Security Alerts, Urgent Interest</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Push Campaigns</span>
            <Bell className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white">4 Scheduled</div>
          <p className="text-[11px] text-slate-500">Daily Inspiration, Premium Upsell</p>
        </div>
      </div>
    </div>
  );
}
