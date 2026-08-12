'use client';

import React, { useState } from 'react';
import { CheckSquare, CheckCircle, XCircle, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminProfileApprovalsPage() {
  const [activeSubTab, setActiveSubTab] = useState<'profiles' | 'photos' | 'bio' | 'documents' | 'rejected'>('photos');

  const subTabs = [
    { id: 'profiles', label: 'Pending Profiles', count: 6 },
    { id: 'photos', label: 'Pending Photos', count: 12 },
    { id: 'bio', label: 'Pending Bio Text', count: 8 },
    { id: 'documents', label: 'Pending Documents', count: 4 },
    { id: 'rejected', label: 'Rejected Submissions', count: 18 },
  ];

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Profile Approval Queue
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Separate Approvals Pipeline: Photos, Bios, Documents & Rejections.
          </p>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        {subTabs.map((st) => (
          <button
            key={st.id}
            onClick={() => setActiveSubTab(st.id as typeof activeSubTab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeSubTab === st.id
                ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span>{st.label}</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              {st.count}
            </span>
          </button>
        ))}
      </div>

      {/* Pending Photos Moderation View */}
      {activeSubTab === 'photos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">Fatima Zahra (#1042)</span>
              <span className="text-[10px] font-mono text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-500/30">
                NEW PHOTO
              </span>
            </div>
            <div className="h-48 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden relative flex items-center justify-center text-slate-400">
              <ImageIcon className="h-10 w-10 text-slate-400" />
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button size="sm" variant="outline" className="flex-1 text-xs border-rose-200 dark:border-rose-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20">
                <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
              </Button>
              <Button size="sm" className="flex-1 text-xs bg-purple-600 hover:bg-purple-500 text-white">
                <CheckCircle className="h-3.5 w-3.5 mr-1" /> Approve
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pending Bio View */}
      {activeSubTab === 'bio' && (
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-900 dark:text-white">Tariq Mahmood (#1084) — Bio Update</span>
              <span className="text-[10px] font-mono text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-500/30">
                PENDING BIO
              </span>
            </div>
            <div className="p-3 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-slate-800 dark:text-slate-300">
              &quot;Assalamu Alaikum. I am a software engineer living in Bangalore, practicing Sunnah...&quot;
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button size="sm" variant="outline" className="text-xs border-rose-200 dark:border-rose-800 text-rose-600">
                Reject Bio
              </Button>
              <Button size="sm" className="text-xs bg-purple-600 hover:bg-purple-500 text-white">
                Approve Bio
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
