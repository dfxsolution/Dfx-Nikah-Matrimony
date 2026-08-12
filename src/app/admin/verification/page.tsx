'use client';

import React, { useState } from 'react';
import { useVerificationStore } from '@/stores/verification.store';
import { useAdminStore } from '@/stores/admin.store';
import { RejectionReasonCode, VerificationDocument } from '@/services/verification/verificationAdapter.interface';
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
  FileText,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function AdminVerificationPage() {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'email' | 'phone' | 'govt-id' | 'selfie' | 'photo' | 'manual' | 'rejected'>('govt-id');
  
  const pendingQueue = useVerificationStore((state) => state.pendingQueue);
  const reviewedHistory = useVerificationStore((state) => state.reviewedHistory);
  const approveDocument = useVerificationStore((state) => state.approveDocument);
  const requestResubmission = useVerificationStore((state) => state.requestResubmission);
  const rejectDocument = useVerificationStore((state) => state.rejectDocument);
  const addAuditLog = useAdminStore((state) => state.addAuditLog);

  // Modal State for Actioning Cases
  const [selectedDoc, setSelectedDoc] = useState<VerificationDocument | null>(null);
  const [actionType, setActionType] = useState<'RESUBMIT' | 'REJECT' | null>(null);
  const [reasonCode, setReasonCode] = useState<RejectionReasonCode>('DOCUMENT_UNCLEAR');
  const [adminNote, setAdminNote] = useState('');

  // Subtabs config
  const subTabs = [
    { id: 'overview', label: 'Verification Overview', icon: ShieldCheck },
    { id: 'email', label: 'Email Verification', icon: Mail },
    { id: 'phone', label: 'Phone Verification', icon: Phone },
    { id: 'govt-id', label: 'Government ID Review', icon: ShieldCheck, count: pendingQueue.length },
    { id: 'selfie', label: 'Selfie Liveness', icon: UserCheck },
    { id: 'photo', label: 'Photo Approval', icon: UserCheck },
    { id: 'manual', label: 'Manual Review Cases', icon: AlertTriangle },
    { id: 'rejected', label: 'Reviewed History & Audit Trail', icon: XCircle, count: reviewedHistory.length },
  ];

  const handleApprove = (doc: VerificationDocument) => {
    approveDocument(doc.id, 'Admin Operator');
    addAuditLog({
      adminId: 'admin-current',
      adminRole: 'VERIFICATION_TEAM',
      action: 'APPROVE_VERIFICATION_DOC',
      category: 'VERIFICATION',
      targetId: doc.userId,
      newValue: 'APPROVED',
      ipAddress: '127.0.0.1',
    });
  };

  const handleActionConfirm = () => {
    if (!selectedDoc || !actionType) return;

    if (actionType === 'RESUBMIT') {
      requestResubmission(selectedDoc.id, reasonCode, adminNote || 'Image blurred / document resubmission required', 'Admin Operator');
      addAuditLog({
        adminId: 'admin-current',
        adminRole: 'VERIFICATION_TEAM',
        action: 'REQUEST_RESUBMISSION',
        category: 'VERIFICATION',
        targetId: selectedDoc.userId,
        newValue: 'RESUBMISSION_REQUIRED',
        ipAddress: '127.0.0.1',
      });
    } else {
      rejectDocument(selectedDoc.id, reasonCode, adminNote || 'Verification rejected', 'Admin Operator');
      addAuditLog({
        adminId: 'admin-current',
        adminRole: 'VERIFICATION_TEAM',
        action: 'REJECT_VERIFICATION_DOC',
        category: 'VERIFICATION',
        targetId: selectedDoc.userId,
        newValue: 'REJECTED',
        ipAddress: '127.0.0.1',
      });
    }

    setSelectedDoc(null);
    setActionType(null);
    setAdminNote('');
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
            Review Government IDs, Liveness Selfies &amp; Audit Verification Lifecycle.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30 text-xs font-bold px-3 py-1">
            {pendingQueue.length} Pending Review
          </Badge>
          <Badge className="bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/30 text-xs font-bold px-3 py-1">
            {reviewedHistory.length} Cases Processed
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

          {pendingQueue.length === 0 ? (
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
                        <span className="text-sm font-bold text-slate-900 dark:text-white font-heading">{doc.userName || doc.userId}</span>
                        <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded">
                          ID: {doc.userId}
                        </span>
                      </div>
                      <p className="text-[11px] text-purple-600 dark:text-purple-400 font-mono mt-0.5">
                        Doc Type: {doc.documentTypeCode} {doc.documentNumber ? `(${doc.documentNumber})` : ''}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> PENDING REVIEW
                    </span>
                  </div>

                  {/* Side-by-Side Comparison */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider block">Live Selfie Match</span>
                      <div className="h-40 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 overflow-hidden relative group">
                        <img src={doc.selfieUrl || doc.frontImageUrl} alt="Selfie" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <a href={doc.selfieUrl || doc.frontImageUrl} target="_blank" rel="noreferrer" className="text-white text-[10px] font-bold bg-black/60 px-2.5 py-1 rounded-full flex items-center gap-1">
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
                        onClick={() => { setSelectedDoc(doc); setActionType('RESUBMIT'); }}
                        className="text-xs text-amber-700 border-amber-200 dark:border-amber-800 hover:bg-amber-50 h-8"
                      >
                        <RefreshCw className="h-3.5 w-3.5 mr-1" /> Request Resubmission
                      </Button>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => handleApprove(doc)}
                      className="text-xs bg-purple-600 hover:bg-purple-500 text-white font-bold h-8 px-4"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve Verification
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. REVIEWED HISTORY & AUDIT TRAIL */}
      {activeSubTab === 'rejected' && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white font-heading">
            Reviewed History &amp; Decision Audit Trail ({reviewedHistory.length})
          </h2>

          {reviewedHistory.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500">
              No reviewed cases recorded in session history yet.
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-3">User ID &amp; Name</th>
                    <th className="p-3">Doc Type</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Reason / Notes</th>
                    <th className="p-3">Reviewed By</th>
                    <th className="p-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {reviewedHistory.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">
                        {h.userName || h.userId}
                        <span className="block text-[10px] text-slate-400 font-mono">{h.userId}</span>
                      </td>
                      <td className="p-3 font-mono">{h.documentTypeCode}</td>
                      <td className="p-3">
                        <Badge
                          className={
                            h.status === 'APPROVED' || h.status === 'VERIFIED'
                              ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 text-[10px]'
                              : h.status === 'RESUBMISSION_REQUIRED'
                              ? 'bg-amber-500/10 text-amber-700 border-amber-500/20 text-[10px]'
                              : 'bg-rose-500/10 text-rose-700 border-rose-500/20 text-[10px]'
                          }
                        >
                          {h.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                        {h.rejectionReason || 'Approved with Verified Badge'}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">{h.reviewedBy || 'Admin'}</td>
                      <td className="p-3 text-slate-400 text-[10px] font-mono">
                        {h.reviewedAt ? new Date(h.reviewedAt).toLocaleString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ACTION DIALOG FOR RESUBMIT / REJECT */}
      {selectedDoc && actionType && (
        <Dialog open={!!selectedDoc} onOpenChange={() => setSelectedDoc(null)}>
          <DialogContent className="max-w-md bg-white rounded-2xl p-6 space-y-4">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-base font-bold font-heading text-slate-900">
                {actionType === 'RESUBMIT' ? 'Request Document Resubmission' : 'Reject Verification Case'}
              </DialogTitle>
              <p className="text-xs text-slate-500">
                Target User: <strong className="text-slate-800">{selectedDoc.userName || selectedDoc.userId}</strong>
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
                  <option value="DOCUMENT_UNCLEAR">DOCUMENT_UNCLEAR - Image blurry or unreadable</option>
                  <option value="DOCUMENT_EXPIRED">DOCUMENT_EXPIRED - Document past expiration date</option>
                  <option value="SELFIE_MISMATCH">SELFIE_MISMATCH - Facial features mismatch</option>
                  <option value="INVALID_DOCUMENT">INVALID_DOCUMENT - Unsupported document type</option>
                  <option value="SUSPICIOUS_SUBMISSION">SUSPICIOUS_SUBMISSION - Security concern</option>
                  <option value="OTHER">OTHER - Custom reason</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800 block">User-Facing Note / Moderation Explanation</label>
                <textarea
                  rows={3}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Provide safe, actionable instructions for the user..."
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:border-purple-600 resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="outline" onClick={() => setSelectedDoc(null)} className="text-xs rounded-full h-9">
                Cancel
              </Button>
              <Button
                onClick={handleActionConfirm}
                className={
                  actionType === 'RESUBMIT'
                    ? 'bg-amber-600 hover:bg-amber-500 text-white text-xs rounded-full h-9 font-bold'
                    : 'bg-rose-600 hover:bg-rose-500 text-white text-xs rounded-full h-9 font-bold'
                }
              >
                Confirm {actionType === 'RESUBMIT' ? 'Resubmission Request' : 'Rejection'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
}
