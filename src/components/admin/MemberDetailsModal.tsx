'use client';

import React from 'react';
import { X, ShieldCheck, Phone, MapPin, Briefcase, GraduationCap, Crown, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AdminMemberItem, MemberAccountStatus } from '@/features/admin/api/adminApi';

interface MemberDetailsModalProps {
  member: AdminMemberItem | null;
  isOpen: boolean;
  onClose: () => void;
  onStatusChange?: (id: string, newStatus: MemberAccountStatus) => void;
}

export function MemberDetailsModal({ member, isOpen, onClose, onStatusChange }: MemberDetailsModalProps) {
  if (!isOpen || !member) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 font-sans">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl relative animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold flex items-center justify-center text-lg border border-purple-200 dark:border-purple-800">
              {member.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
                {member.name}
                {member.isVerified && <ShieldCheck className="h-4 w-4 text-emerald-500" />}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">Member ID: {member.id} • {member.email}</p>
            </div>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose} className="h-8 w-8 text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Status Chips */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-semibold flex items-center gap-1">
            <Crown className="h-3.5 w-3.5 text-amber-500" /> Tier: {member.tier}
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-semibold flex items-center gap-1">
            <CheckCircle className="h-3.5 w-3.5" /> Status: {member.status}
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            Gender: {member.gender}
          </span>
        </div>

        {/* Profile Info Grid */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 font-mono flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Location</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{member.location || 'Not provided'}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 font-mono flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> Occupation</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{member.occupation || 'Not provided'}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 font-mono flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" /> Education</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{member.education || 'Not provided'}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 font-mono flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Phone</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200">{member.phone || 'Not provided'}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <Button size="sm" variant="outline" onClick={onClose} className="text-xs border-slate-200 dark:border-slate-800">
            Close Window
          </Button>
          <div className="flex items-center gap-2">
            {member.status === 'ACTIVE' ? (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  if (onStatusChange) onStatusChange(member.id, 'SUSPENDED');
                  onClose();
                }}
                className="text-xs bg-rose-600 hover:bg-rose-500"
              >
                Suspend Account
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  if (onStatusChange) onStatusChange(member.id, 'ACTIVE');
                  onClose();
                }}
                className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                Activate Account
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
