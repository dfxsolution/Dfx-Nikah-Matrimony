'use client';

import React, { useState } from 'react';
import { Send, Mail, MessageSquare, Bell, Megaphone, Tag, Gift, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminMarketingPage() {
  const [activeSubTab, setActiveSubTab] = useState<'campaigns' | 'email' | 'sms' | 'whatsapp' | 'push' | 'announcements' | 'coupons' | 'referrals'>('campaigns');

  const subTabs = [
    { id: 'campaigns', label: 'All Campaigns', icon: Send },
    { id: 'email', label: 'Email Campaigns', icon: Mail },
    { id: 'sms', label: 'SMS Campaigns', icon: MessageSquare },
    { id: 'whatsapp', label: 'WhatsApp Broadcast', icon: MessageSquare },
    { id: 'push', label: 'Push Notifications', icon: Bell },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'coupons', label: 'Coupons Manager', icon: Tag },
    { id: 'referrals', label: 'Referral Programs', icon: Gift },
  ];

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Send className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Marketing & Broadcast Campaigns
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Email, SMS, WhatsApp, Push Notifications, Announcements, Coupons & Referrals.
          </p>
        </div>
        <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
          <Plus className="h-3.5 w-3.5 mr-1" /> Create New Campaign
        </Button>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
        {subTabs.map((st) => {
          const Icon = st.icon;
          return (
            <button
              key={st.id}
              onClick={() => setActiveSubTab(st.id as typeof activeSubTab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                activeSubTab === st.id
                  ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{st.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading uppercase tracking-wider text-xs">
          Active Marketing Campaigns ({activeSubTab.toUpperCase()})
        </h2>

        <div className="space-y-3 text-xs">
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">Ramadan Special Offer — 30% Off Premium Gold</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                Channel: Email & Push • Reach: 14,200 Members • Open Rate: 42.8%
              </div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
              ACTIVE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
