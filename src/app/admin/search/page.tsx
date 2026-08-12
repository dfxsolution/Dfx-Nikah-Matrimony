'use client';

import React from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminSearchPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Search className="h-5 w-5 text-emerald-400" /> Search Index Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Algolia / Elasticsearch Index Triggers, Synonyms, Stop Words & Search Ranking Rules.
          </p>
        </div>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs">
          <RefreshCw className="h-3.5 w-3.5 mr-1" /> Trigger Full Reindex
        </Button>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading">Search Index Status</h2>
        <div className="p-3.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
          <div>
            <div className="font-semibold text-slate-200">Profiles Search Index</div>
            <div className="text-[11px] text-slate-400 font-mono">48,290 Indexed Documents • Last Reindex: 2 hours ago</div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            HEALTHY
          </span>
        </div>
      </div>
    </div>
  );
}
