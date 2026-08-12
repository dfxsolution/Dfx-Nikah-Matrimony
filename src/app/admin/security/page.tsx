'use client';

import React from 'react';
import { useAdminStore } from '@/stores/admin.store';
import { Lock, ShieldAlert, KeyRound, Clock, UserCheck, AlertOctagon, Power } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminSecurityCenterPage() {
  const securityPolicy = useAdminStore((state) => state.securityPolicy);
  const updateSecurityPolicy = useAdminStore((state) => state.updateSecurityPolicy);
  const addAuditLog = useAdminStore((state) => state.addAuditLog);

  const handleToggleMfa = () => {
    const newValue = !securityPolicy.mfaRequired;
    updateSecurityPolicy({ mfaRequired: newValue });
    addAuditLog({
      adminId: 'admin-current',
      adminRole: 'SUPER_ADMIN',
      action: 'UPDATE_SECURITY_POLICY',
      category: 'SECURITY',
      previousValue: `MFA: ${!newValue}`,
      newValue: `MFA: ${newValue}`,
      ipAddress: '127.0.0.1',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            <Lock className="h-5 w-5 text-emerald-400" /> Enterprise Security Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Global Login Policies, Session Management, MFA Readiness & Failed Attempt Controls.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span> Security Shield Active
          </span>
        </div>
      </div>

      {/* Security Policies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Authentication & Password Policy */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-emerald-400" /> Authentication & Password Rules
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Minimum Password Length</span>
                <p className="text-[11px] text-slate-400">Current requirement: {securityPolicy.minPasswordLength} chars</p>
              </div>
              <input
                type="number"
                value={securityPolicy.minPasswordLength}
                onChange={(e) => updateSecurityPolicy({ minPasswordLength: Number(e.target.value) })}
                className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-xs text-emerald-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Multi-Factor Authentication (MFA)</span>
                <p className="text-[11px] text-slate-400">Enforce OTP/Authenticator for Admin Roles</p>
              </div>
              <Button
                variant={securityPolicy.mfaRequired ? 'default' : 'outline'}
                size="sm"
                onClick={handleToggleMfa}
                className={securityPolicy.mfaRequired ? 'bg-emerald-600 hover:bg-emerald-500' : ''}
              >
                {securityPolicy.mfaRequired ? 'ENABLED' : 'DISABLED'}
              </Button>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Max Failed Login Attempts</span>
                <p className="text-[11px] text-slate-400">Account locked after threshold</p>
              </div>
              <input
                type="number"
                value={securityPolicy.maxFailedAttempts}
                onChange={(e) => updateSecurityPolicy({ maxFailedAttempts: Number(e.target.value) })}
                className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-xs text-amber-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Session Timeout & Rate Limiting */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white font-heading flex items-center gap-2">
            <Clock className="h-4 w-4 text-teal-400" /> Session Management & Rate Limits
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Admin Session Timeout</span>
                <p className="text-[11px] text-slate-400">Inactivity threshold before auto logout</p>
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={securityPolicy.sessionTimeoutMinutes}
                  onChange={(e) => updateSecurityPolicy({ sessionTimeoutMinutes: Number(e.target.value) })}
                  className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-xs text-teal-400 focus:outline-none"
                />
                <span className="text-slate-400 text-[11px]">mins</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">API Rate Limiting</span>
                <p className="text-[11px] text-slate-400">Requests allowed per IP per minute</p>
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={securityPolicy.rateLimitPerMinute}
                  onChange={(e) => updateSecurityPolicy({ rateLimitPerMinute: Number(e.target.value) })}
                  className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-center font-mono text-xs text-teal-400 focus:outline-none"
                />
                <span className="text-slate-400 text-[11px]">req/m</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800">
              <div>
                <span className="font-medium text-slate-200">Emergency Force Logout</span>
                <p className="text-[11px] text-slate-400">Revoke all active admin sessions globally</p>
              </div>
              <Button variant="destructive" size="sm" className="bg-rose-600 hover:bg-rose-500">
                <Power className="h-3.5 w-3.5 mr-1" /> Force Logout All
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Security Session Monitor */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white font-heading flex items-center justify-between">
          <span className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-emerald-400" /> Active Admin Sessions (2)
          </span>
          <span className="text-xs text-slate-400 font-normal">Real-Time IP Tracking</span>
        </h2>

        <div className="space-y-2 text-xs">
          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
              <div>
                <div className="font-semibold text-slate-200">Super Admin (Current Session)</div>
                <div className="text-[11px] text-slate-400 font-mono">IP: 127.0.0.1 • Device: Chrome Windows 11</div>
              </div>
            </div>
            <span className="text-xs text-emerald-400 font-medium">ACTIVE NOW</span>
          </div>

          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-teal-400"></div>
              <div>
                <div className="font-semibold text-slate-200">Verification Team Moderator</div>
                <div className="text-[11px] text-slate-400 font-mono">IP: 192.168.1.45 • Device: Safari macOS</div>
              </div>
            </div>
            <Button variant="outline" size="sm" className="text-xs text-rose-400 border-rose-500/30 hover:bg-rose-500/10">
              Revoke Session
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
