'use client';

import React from 'react';
import { Users, Search, ShieldAlert, GitMerge } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Users className="h-5 w-5 text-emerald-400" /> User Control Center & Duplicate Detection
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Search, Filter by Tier/Verification, Profile Editing, Account Suspension & Duplicate Profile Merge.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search users by name, email, phone, ID or IP address..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Registered Users (48,290)</span>
          <span className="text-xs text-amber-400 flex items-center gap-1 font-mono">
            <GitMerge className="h-3.5 w-3.5" /> 2 Potential Duplicates Detected
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="p-3">User ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Tier</th>
                <th className="p-3">Verification</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              <tr className="hover:bg-slate-900/50">
                <td className="p-3 text-slate-400">#1001</td>
                <td className="p-3 text-white font-semibold">Zaid Rahman</td>
                <td className="p-3 text-amber-400 font-semibold">GOLD</td>
                <td className="p-3 text-emerald-400">✓ Level 3 Identity</td>
                <td className="p-3 text-emerald-400 font-semibold">ACTIVE</td>
                <td className="p-3 text-right space-x-2">
                  <Button size="sm" variant="outline" className="text-xs border-slate-700">
                    Edit
                  </Button>
                  <Button size="sm" variant="destructive" className="text-xs bg-rose-600 hover:bg-rose-500">
                    <ShieldAlert className="h-3.5 w-3.5 mr-1" /> Suspend
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
