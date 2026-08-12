'use client';

import React, { useState } from 'react';
import { Heart, Search, Filter, Sliders, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, Column } from '@/components/admin/DataTable';
import { MatchPairDTO } from '@/domain/match/types';

export default function AdminMatchManagementPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'mutual' | 'suggested' | 'manual'>('all');

  const mockMatches: MatchPairDTO[] = [
    { id: 'mp-101', maleUserId: 'm-101', maleUserName: 'Zaid Rahman', femaleUserId: 'f-201', femaleUserName: 'Fatima Al-Hassan', compatibilityScore: 96, status: 'MUTUAL_MATCH', matchedAt: '2026-08-08' },
    { id: 'mp-102', maleUserId: 'm-102', maleUserName: 'Tariq Mahmood', femaleUserId: 'f-202', femaleUserName: 'Aisha Siddiqui', compatibilityScore: 91, status: 'INTEREST_EXPRESSED', matchedAt: '2026-08-07' },
    { id: 'mp-103', maleUserId: 'm-103', maleUserName: 'Bilal Khan', femaleUserId: 'f-203', femaleUserName: 'Zainab Begum', compatibilityScore: 88, status: 'SUGGESTED', matchedAt: '2026-08-06' },
  ];

  const columns: Column<MatchPairDTO>[] = [
    { header: 'Match ID', accessorKey: 'id', sortable: true },
    {
      header: 'Male Profile',
      cell: (row) => <span className="font-semibold text-slate-900 dark:text-white font-sans">{row.maleUserName}</span>,
    },
    {
      header: 'Female Profile',
      cell: (row) => <span className="font-semibold text-slate-900 dark:text-white font-sans">{row.femaleUserName}</span>,
    },
    {
      header: 'Compatibility',
      cell: (row) => (
        <span className="font-bold text-purple-700 dark:text-purple-400 font-mono text-xs">
          {row.compatibilityScore}% Match
        </span>
      ),
      sortable: true,
    },
    {
      header: 'Status',
      cell: (row) => (
        <span
          className={`text-[10px] px-2 py-0.5 rounded font-mono border ${
            row.status === 'MUTUAL_MATCH'
              ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
              : 'bg-purple-50 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-500/30'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: () => (
        <div className="flex items-center gap-1.5 justify-end font-sans">
          <Button size="sm" variant="outline" className="text-[11px] h-7 px-2 border-slate-200 dark:border-slate-800">
            View Pair
          </Button>
          <Button size="sm" className="text-[11px] h-7 px-2 bg-purple-600 hover:bg-purple-500 text-white">
            Override Score
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <Heart className="h-5 w-5 text-rose-500" /> Match Management Operations
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Compatibility Algorithms, Active Match Pairs, Manual Override & Recommendation Boosts.
          </p>
        </div>
        <Button size="sm" className="bg-purple-600 hover:bg-purple-500 text-xs text-white">
          <Sliders className="h-3.5 w-3.5 mr-1.5" /> Adjust Algorithm Weights
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'all'
              ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All Matches (380)
        </button>
        <button
          onClick={() => setActiveTab('mutual')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
            activeTab === 'mutual'
              ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Mutual Interest (124)
        </button>
      </div>

      <DataTable data={mockMatches} columns={columns} searchPlaceholder="Search match pairs by member name or ID..." />
    </div>
  );
}
