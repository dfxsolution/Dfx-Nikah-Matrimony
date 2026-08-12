'use client';

import React from 'react';
import { useAdminStore } from '@/stores/admin.store';
import { FileText, Filter } from 'lucide-react';

export default function AdminAuditLogsPage() {
  const auditLogs = useAdminStore((state) => state.auditLogs);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-400" /> Immutable Admin Audit Trail
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete, Unalterable Event Log: Who, What Action, Category, IP Address, Previous & New Values.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">Total Audit Records: {auditLogs.length}</span>
          <button className="text-xs text-emerald-400 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" /> Filter Logs
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900 text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Role</th>
                <th className="p-3">Action</th>
                <th className="p-3">Category</th>
                <th className="p-3">Previous Value</th>
                <th className="p-3">New Value</th>
                <th className="p-3">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-900/50">
                  <td className="p-3 text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="p-3 text-emerald-400 font-semibold">{log.adminRole}</td>
                  <td className="p-3 text-slate-200 font-semibold">{log.action}</td>
                  <td className="p-3 text-teal-400">{log.category}</td>
                  <td className="p-3 text-slate-400">{log.previousValue || '—'}</td>
                  <td className="p-3 text-slate-200">{log.newValue || '—'}</td>
                  <td className="p-3 text-slate-500">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
