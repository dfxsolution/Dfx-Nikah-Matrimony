'use client';

import React from 'react';
import { Navigation, Plus, MoveVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminNavigationBuilderPage() {
  const items = [
    { id: 'nav-1', label: 'Matches', href: '/matches', location: 'HEADER', order: 1, isVisible: true },
    { id: 'nav-2', label: 'Guidance Hub', href: '/guidance', location: 'HEADER', order: 2, isVisible: true },
    { id: 'nav-3', label: 'Identity Verification', href: '/account/verification', location: 'HEADER', order: 3, isVisible: true },
    { id: 'nav-4', label: 'Messages', href: '/chat', location: 'HEADER', order: 4, isVisible: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Navigation className="h-5 w-5 text-emerald-400" /> Navigation & Menu Builder
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic Header, Footer & Sidebar Navigation Structure per Tenant.
          </p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Nav Item
        </Button>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-semibold text-white font-heading">Header Navigation Ordering</h2>

        <div className="space-y-2 text-xs">
          {items.map((item) => (
            <div key={item.id} className="p-3 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MoveVertical className="h-4 w-4 text-slate-500 cursor-grab" />
                <span className="font-semibold text-white">{item.label}</span>
                <span className="font-mono text-[10px] text-teal-400">{item.href}</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                VISIBLE
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
