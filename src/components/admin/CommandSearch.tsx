'use client';

import React, { useState, useEffect } from 'react';
import { Search, Users, CreditCard, FileText, LifeBuoy, Settings, X, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export function CommandSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const searchItems = [
    { title: 'Zaid Rahman (#1001)', type: 'Member Profile', href: '/admin/members', icon: Users },
    { title: 'Fatima Al-Hassan (#1002)', type: 'Member Profile', href: '/admin/members', icon: Users },
    { title: 'Razorpay Payment #pay_N8912z', type: 'Transaction', href: '/admin/payments', icon: CreditCard },
    { title: 'Privacy Policy CMS Article', type: 'CMS Article', href: '/admin/cms', icon: FileText },
    { title: 'Support Ticket #SLA-904', type: 'Support Helpdesk', href: '/admin/support', icon: LifeBuoy },
    { title: 'Branding & Primary Color Settings', type: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  const filtered = query.trim()
    ? searchItems.filter((i) => i.title.toLowerCase().includes(query.toLowerCase()) || i.type.toLowerCase().includes(query.toLowerCase()))
    : searchItems;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors w-48 sm:w-64"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="truncate">Search platform...</span>
        <kbd className="ml-auto font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
          ⌘K
        </kbd>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden font-sans space-y-2">
            <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <Search className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type to search members, payments, support tickets, CMS..."
                className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
              />
              <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.map((item, index) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={index}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-purple-50 dark:hover:bg-slate-800/80 transition-colors text-xs group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded bg-purple-100 dark:bg-slate-800 text-purple-600 dark:text-purple-400">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white block">{item.title}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">{item.type}</span>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-purple-600 transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
