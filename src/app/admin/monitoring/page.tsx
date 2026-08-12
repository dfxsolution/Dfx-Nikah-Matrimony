'use client';

import React from 'react';
import { Activity, Server, Cpu, Database, Zap } from 'lucide-react';

export default function AdminMonitoringPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-400" /> System Monitoring & Observability
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Application Health, API Response Times, Queue Status, Storage Usage & Performance Metrics.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">API Response Time</span>
            <Zap className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">42 ms</div>
          <p className="text-[11px] text-slate-500">P99 Latency &lt; 100ms</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">CPU Utilization</span>
            <Cpu className="h-4 w-4 text-teal-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">18.4%</div>
          <p className="text-[11px] text-slate-500">4 Workers Active</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Database Connections</span>
            <Database className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">24 / 100</div>
          <p className="text-[11px] text-slate-500">Pool Health: Optimal</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Memory Usage</span>
            <Server className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">1.2 GB</div>
          <p className="text-[11px] text-slate-500">Node process heap limit: 4 GB</p>
        </div>
      </div>
    </div>
  );
}
