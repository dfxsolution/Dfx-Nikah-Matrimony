'use client';

import React, { useState } from 'react';
import { CheckSquare, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAdminPendingProfileApprovals, useReviewProfile } from '@/features/admin/hooks/useAdminQueries';
import { ProfileRejectionReasonCode } from '@/features/admin/api/adminApi';

/**
 * Real Admin profile-approval integration (Stage 14 — was entirely unwired;
 * `GET /admin/profiles/pending` / `POST /admin/profiles/:userId/review`
 * existed backend-side since Stage 5B with zero frontend consumer).
 *
 * Only the "Pending Profiles" tab is real — the backend has ONE whole-profile
 * approve/reject action, no granular photo/bio/document sub-approval
 * endpoints. The other tabs (Photos/Bio/Documents/Rejected) were previously
 * fully fake (hardcoded fixtures, buttons that did nothing) — kept visible
 * but marked deferred/unavailable rather than left as working-looking fakes.
 */
const REASON_CODES: ProfileRejectionReasonCode[] = [
  'INCOMPLETE_INFORMATION',
  'INAPPROPRIATE_CONTENT',
  'PHOTO_QUALITY_ISSUE',
  'SUSPECTED_FAKE_PROFILE',
  'POLICY_VIOLATION',
  'OTHER',
];

export default function AdminProfileApprovalsPage() {
  const [activeSubTab, setActiveSubTab] = useState<'profiles' | 'photos' | 'bio' | 'documents' | 'rejected'>('profiles');
  const { data, isLoading } = useAdminPendingProfileApprovals({ page: 1, pageSize: 100 });
  const reviewProfile = useReviewProfile();
  const [rejectingUserId, setRejectingUserId] = useState<string | null>(null);
  const [reasonCode, setReasonCode] = useState<ProfileRejectionReasonCode>('INCOMPLETE_INFORMATION');

  const pending = data?.data ?? [];

  const subTabs = [
    { id: 'profiles' as const, label: 'Pending Profiles', count: pending.length, deferred: false },
    { id: 'photos' as const, label: 'Pending Photos', count: 0, deferred: true },
    { id: 'bio' as const, label: 'Pending Bio Text', count: 0, deferred: true },
    { id: 'documents' as const, label: 'Pending Documents', count: 0, deferred: true },
    { id: 'rejected' as const, label: 'Rejected Submissions', count: 0, deferred: true },
  ];

  const handleApprove = (userId: string) => {
    reviewProfile.mutate({ userId, input: { action: 'APPROVE' } });
  };

  const handleReject = (userId: string) => {
    reviewProfile.mutate(
      { userId, input: { action: 'REJECT', reasonCode } },
      { onSuccess: () => setRejectingUserId(null) }
    );
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Profile Approval Queue
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Real, whole-profile publication/discovery approval (distinct from identity verification).
          </p>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        {subTabs.map((st) => (
          <button
            key={st.id}
            onClick={() => setActiveSubTab(st.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeSubTab === st.id
                ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <span>{st.label}</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              {st.deferred ? '—' : st.count}
            </span>
          </button>
        ))}
      </div>

      {/* Real Pending Profiles */}
      {activeSubTab === 'profiles' && (
        isLoading ? (
          <div className="flex items-center justify-center py-10 text-slate-400 gap-2 text-xs">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading pending profiles…
          </div>
        ) : pending.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-10">No profiles awaiting approval.</p>
        ) : (
          <div className="space-y-3">
            {pending.map((p) => (
              <div key={p.userId} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-xs shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">{p.userName} — {p.gender ?? 'Unknown'}</span>
                  <span className="text-[10px] font-mono text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-500/30">
                    {p.completionScore}% complete
                  </span>
                </div>

                {rejectingUserId === p.userId ? (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <select
                      value={reasonCode}
                      onChange={(e) => setReasonCode(e.target.value as ProfileRejectionReasonCode)}
                      className="flex-1 h-8 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 text-xs"
                    >
                      {REASON_CODES.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <Button size="sm" variant="outline" onClick={() => setRejectingUserId(null)} className="text-xs">Cancel</Button>
                    <Button size="sm" onClick={() => handleReject(p.userId)} disabled={reviewProfile.isPending} className="text-xs bg-rose-600 hover:bg-rose-500 text-white">
                      Confirm Reject
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <Button size="sm" variant="outline" onClick={() => setRejectingUserId(p.userId)} className="flex-1 text-xs border-rose-200 dark:border-rose-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20">
                      <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                    </Button>
                    <Button size="sm" onClick={() => handleApprove(p.userId)} disabled={reviewProfile.isPending} className="flex-1 text-xs bg-purple-600 hover:bg-purple-500 text-white">
                      <CheckCircle className="h-3.5 w-3.5 mr-1" /> Approve
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* Deferred tabs — no backend endpoint exists for granular photo/bio/document approval */}
      {activeSubTab !== 'profiles' && (
        <div className="p-8 rounded-xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-1">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Not available in the current backend contract</p>
          <p className="text-[11px] text-slate-400">
            Only whole-profile approval exists server-side (approve/reject one profile at a time). Separate photo, bio-text, and
            document-level moderation queues are not implemented — deferred to a future backend checkpoint, not faked here.
          </p>
        </div>
      )}
    </div>
  );
}
