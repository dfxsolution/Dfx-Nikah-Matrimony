'use client';

import React, { useState } from 'react';
import { useAdminVerificationQueue, useAdminReviewVerification } from '@/features/verification/hooks/useVerificationQueries';
import { AdminVerificationQueueItem, ReviewAction, RejectionReasonCode } from '@/features/verification/api/verificationApi';
import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Mail,
  Phone,
  UserCheck,
  AlertTriangle,
  RefreshCw,
  Clock,
  Eye,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/** Matches backend RejectionReasonCode exactly (verification.types.ts) — SUSPICIOUS_SUBMISSION removed (never existed backend-side), DOCUMENT_NOT_SUPPORTED/LIVENESS_FAILED added. */
const REASON_CODE_OPTIONS: Array<{ value: RejectionReasonCode; label: string }> = [
  { value: 'DOCUMENT_UNCLEAR', label: 'DOCUMENT_UNCLEAR - Image blurry or unreadable' },
  { value: 'DOCUMENT_EXPIRED', label: 'DOCUMENT_EXPIRED - Document past expiration date' },
  { value: 'DOCUMENT_NOT_SUPPORTED', label: 'DOCUMENT_NOT_SUPPORTED - Unsupported document type' },
  { value: 'DOCUMENT_MISMATCH', label: 'DOCUMENT_MISMATCH - Details did not match profile' },
  { value: 'SELFIE_MISMATCH', label: 'SELFIE_MISMATCH - Facial features mismatch' },
  { value: 'LIVENESS_FAILED', label: 'LIVENESS_FAILED - Could not confirm a live selfie' },
  { value: 'INVALID_DOCUMENT', label: 'INVALID_DOCUMENT - Document could not be validated' },
  { value: 'OTHER', label: 'OTHER - Custom reason' },
];

export default function AdminVerificationPage() {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'email' | 'phone' | 'govt-id' | 'selfie' | 'photo' | 'manual' | 'rejected'>('govt-id');

  const { data: pendingQueue = [], isLoading, isError } = useAdminVerificationQueue({ pageSize: 50 });
  const reviewMutation = useAdminReviewVerification();

  // Modal state for actioning cases
  const [selectedDoc, setSelectedDoc] = useState<AdminVerificationQueueItem | null>(null);
  const [actionType, setActionType] = useState<'REQUEST_RESUBMIT' | 'REJECT' | null>(null);
  const [reasonCode, setReasonCode] = useState<RejectionReasonCode>('DOCUMENT_UNCLEAR');
  const [adminNote, setAdminNote] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  // Subtabs config — email/phone/selfie/photo/manual have no backend
  // endpoint (only govt-id review exists in the frozen contract) and remain
  // decorative placeholders, unchanged from before this stage.
  const subTabs = [
    { id: 'overview', label: 'Verification Overview', icon: ShieldCheck },
    { id: 'email', label: 'Email Verification', icon: Mail },
    { id: 'phone', label: 'Phone Verification', icon: Phone },
    { id: 'govt-id', label: 'Government ID Review', icon: ShieldCheck, count: pendingQueue.length },
    { id: 'selfie', label: 'Selfie Liveness', icon: UserCheck },
    { id: 'photo', label: 'Photo Approval', icon: UserCheck },
    { id: 'manual', label: 'Manual Review Cases', icon: AlertTriangle },
    { id: 'rejected', label: 'Reviewed History & Audit Trail', icon: XCircle },
  ];

  const runReview = async (id: string, action: ReviewAction, extra?: { reasonCode?: RejectionReasonCode; adminNote?: string }) => {
    setActionError(null);
    try {
      // Acting admin is always derived from the JWT server-side — nothing
      // identifying the admin is ever sent in this request body.
      await reviewMutation.mutateAsync({ id, input: { action, ...extra } });
      setSelectedDoc(null);
      setActionType(null);
      setAdminNote('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to submit review. Please try again.');
    }
  };

  const handleApprove = (doc: AdminVerificationQueueItem) => runReview(doc.id, 'APPROVE');

  const handleActionConfirm = () => {
    if (!selectedDoc || !actionType) return;
    runReview(selectedDoc.id, actionType, { reasonCode, adminNote: adminNote || undefined });
  };

  return (
    <div className="space-y-6 font-sans">

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold font-heading text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-purple-600 dark:text-purple-400" /> Identity Verification Center
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Review Government IDs and manage the identity verification lifecycle.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30 text-xs font-bold px-3 py-1">
            {pendingQueue.length} Pending Review
          </Badge>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
        {subTabs.map((st) => {
          const Icon = st.icon;
          return (
            <button
              key={st.id}
              onClick={() => setActiveSubTab(st.id as typeof activeSubTab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                activeSubTab === st.id
                  ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{st.label}</span>
              {st.count !== undefined && st.count > 0 && (
                <span className="ml-1 text-[10px] px-1.5 py-0.2 bg-purple-600 text-white rounded-full font-bold">
                  {st.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 1. GOVT ID REVIEW QUEUE */}
      {(activeSubTab === 'govt-id' || activeSubTab === 'overview') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">
              Government ID Review Queue ({pendingQueue.length})
            </h2>
          </div>

          {actionError && (
            <div className="p-3 bg-destructive/10 text-destructive text-xs rounded-xl font-medium">{actionError}</div>
          )}

          {isLoading ? (
            <div className="p-12 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : isError ? (
            <div className="p-8 text-center bg-destructive/5 border border-destructive/20 rounded-2xl text-xs text-destructive font-semibold">
              Failed to load the verification queue.
            </div>
          ) : pendingQueue.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">All queues cleared!</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                There are currently no pending identity verification cases awaiting moderation review.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {pendingQueue.map((doc) => (
                <div key={doc.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white font-heading">{doc.userName}</span>
                        <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded">
                          ID: {doc.userId}
                        </span>
                      </div>
                      <p className="text-[11px] text-purple-600 dark:text-purple-400 font-mono mt-0.5">
                        Doc Type: {doc.documentType}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {doc.status}
                    </span>
                  </div>

                  {/* Side-by-Side Comparison — short-lived (5min) signed URLs, never cached beyond this render */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">Selfie</span>
                      <div className="h-40 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden relative group">
                        <img src={doc.selfieUrl} alt="Selfie" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <a href={doc.selfieUrl} target="_blank" rel="noreferrer" className="text-white text-[10px] font-bold bg-black/60 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <Eye className="h-3 w-3" /> Zoom
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">Govt Identity Card</span>
                      <div className="h-40 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden relative group">
                        <img src={doc.frontImageUrl} alt="ID Document" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <a href={doc.frontImageUrl} target="_blank" rel="noreferrer" className="text-white text-[10px] font-bold bg-black/60 px-2.5 py-1 rounded-full flex items-center gap-1">
                            <Eye className="h-3 w-3" /> Zoom
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => { setSelectedDoc(doc); setActionType('REJECT'); }}
                        className="text-xs text-rose-600 border-rose-200 dark:border-rose-800 hover:bg-rose-50 h-8"
                      >
                        <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => { setSelectedDoc(doc); setActionType('REQUEST_RESUBMIT'); }}
                        className="text-xs text-amber-700 border-amber-200 dark:border-amber-800 hover:bg-amber-50 h-8"
                      >
                        <RefreshCw className="h-3.5 w-3.5 mr-1" /> Request Resubmission
                      </Button>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => handleApprove(doc)}
                      disabled={reviewMutation.isPending}
                      className="text-xs bg-purple-600 hover:bg-purple-500 text-white font-bold h-8 px-4"
                    >
                      {reviewMutation.isPending ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5 mr-1" />}
                      Approve Verification
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. REVIEWED HISTORY — no dedicated backend endpoint exists for
          verification review history (only the pending queue + the review
          action, per the frozen contract). Reviewed cases are recorded in
          the platform's real audit log (action=APPROVE_VERIFICATION /
          REJECT_VERIFICATION / REQUEST_VERIFICATION_RESUBMIT), viewable via
          Admin Audit Logs — not duplicated here with invented data. */}
      {activeSubTab === 'rejected' && (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
          <ShieldCheck className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Reviewed history lives in the Audit Log</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Every approve/reject/resubmission decision is recorded in the platform audit log
            (actions APPROVE_VERIFICATION, REJECT_VERIFICATION, REQUEST_VERIFICATION_RESUBMIT).
            See Admin &rarr; Audit Logs to review past decisions.
          </p>
        </div>
      )}

      {/* ACTION DIALOG FOR RESUBMIT / REJECT */}
      {selectedDoc && actionType && (
        <Dialog open={!!selectedDoc} onOpenChange={() => { setSelectedDoc(null); setActionType(null); }}>
          <DialogContent className="max-w-md bg-white rounded-2xl p-6 space-y-4">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-base font-bold font-heading text-slate-900">
                {actionType === 'REQUEST_RESUBMIT' ? 'Request Document Resubmission' : 'Reject Verification Case'}
              </DialogTitle>
              <p className="text-xs text-slate-500">
                Target User: <strong className="text-slate-800">{selectedDoc.userName}</strong>
              </p>
            </DialogHeader>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-800 block">Structured Reason Code</label>
                <select
                  value={reasonCode}
                  onChange={(e) => setReasonCode(e.target.value as RejectionReasonCode)}
                  className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg font-semibold text-slate-800 focus:outline-none focus:border-purple-600"
                >
                  {REASON_CODE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800 block">Internal Note (optional)</label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Internal note for this decision..."
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:border-purple-600 resize-none"
                />
                {/* The member only ever sees the backend's safe, mapped
                    message for `reasonCode` (verification.mapper.ts) — this
                    note has no guaranteed member-safe distinction in the
                    schema today, so it's labeled "internal" here rather than
                    implying it's always shown to the member as-is. */}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" onClick={() => { setSelectedDoc(null); setActionType(null); }} className="text-xs rounded-full h-9">
                Cancel
              </Button>
              <Button
                onClick={handleActionConfirm}
                disabled={reviewMutation.isPending}
                className={
                  actionType === 'REQUEST_RESUBMIT'
                    ? 'bg-amber-600 hover:bg-amber-500 text-white text-xs rounded-full h-9 font-bold'
                    : 'bg-rose-600 hover:bg-rose-500 text-white text-xs rounded-full h-9 font-bold'
                }
              >
                {reviewMutation.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : `Confirm ${actionType === 'REQUEST_RESUBMIT' ? 'Resubmission Request' : 'Rejection'}`}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
}
