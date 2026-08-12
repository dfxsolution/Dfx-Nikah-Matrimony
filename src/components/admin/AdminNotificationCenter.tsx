'use client';

import React, { useState } from 'react';
import { Bell, CheckCircle2, ShieldCheck, AlertCircle, CreditCard, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AdminNotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: '1', title: 'Level 3 Identity Upload Pending', time: '5m ago', type: 'VERIFICATION', unread: true },
    { id: '2', title: 'New Gold Plan Subscription (₹2,499)', time: '14m ago', type: 'PAYMENT', unread: true },
    { id: '3', title: 'Profile Photo Moderation Escalated', time: '42m ago', type: 'APPROVAL', unread: false },
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <div className="relative font-sans">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white font-mono">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden text-xs">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-bold text-slate-900 dark:text-white font-heading">Platform Notifications</span>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold hover:underline">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.map((n) => (
              <div key={n.id} className={`p-3 space-y-1 ${n.unread ? 'bg-purple-50/50 dark:bg-purple-950/20' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-slate-200">{n.title}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{n.time}</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  {n.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
