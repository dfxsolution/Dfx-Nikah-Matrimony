'use client';

import React, { useState } from 'react';
import { ShieldCheck, Upload, AlertCircle, FileCheck, UserCheck, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVerificationStore } from '@/stores/verification.store';

export default function UserVerificationCenterPage() {
  const submitUserVerification = useVerificationStore((state) => state.submitUserVerification);
  const [docType, setDocType] = useState('PASSPORT');
  const [docNum, setDocNum] = useState('');
  const [fileUploaded, setFileUploaded] = useState(false);
  const [status, setStatus] = useState<'NONE' | 'PENDING' | 'VERIFIED'>('NONE');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNum) return;

    submitUserVerification({
      userId: 'usr-current',
      userName: 'Current Member',
      documentTypeCode: docType,
      documentNumber: docNum,
      frontImageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
    });

    setStatus('PENDING');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-6 px-4 font-sans">
      <div className="border-b border-border pb-4 space-y-1">
        <h1 className="text-2xl font-bold text-foreground font-heading flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-primary" /> Identity Verification Center
        </h1>
        <p className="text-sm text-muted-foreground">
          Upgrade your trust level and get verified badges to increase matchmaking compatibility.
        </p>
      </div>

      {/* Multi-Level Status Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 flex items-center gap-3">
          <FileCheck className="h-8 w-8 text-emerald-600" />
          <div>
            <div className="text-xs font-semibold text-emerald-800">Level 1: Contact</div>
            <p className="text-[11px] text-emerald-600 font-medium">✓ Phone & Email Verified</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-teal-500/20 bg-teal-500/5 flex items-center gap-3">
          <UserCheck className="h-8 w-8 text-teal-600" />
          <div>
            <div className="text-xs font-semibold text-teal-800">Level 2: Selfie</div>
            <p className="text-[11px] text-teal-600 font-medium">✓ Photo Match & Liveness</p>
          </div>
        </div>

        <div className={`p-4 rounded-xl border flex items-center gap-3 ${
          status === 'VERIFIED'
            ? 'border-emerald-500/20 bg-emerald-500/5'
            : status === 'PENDING'
            ? 'border-amber-500/20 bg-amber-500/5'
            : 'border-border bg-card'
        }`}>
          <ShieldCheck className={`h-8 w-8 ${status === 'VERIFIED' ? 'text-emerald-600' : 'text-slate-400'}`} />
          <div>
            <div className="text-xs font-semibold text-slate-800">Level 3: Govt ID</div>
            <p className="text-[11px] text-slate-500 font-medium">
              {status === 'VERIFIED' ? '✓ ID Verified' : status === 'PENDING' ? 'Pending Review' : 'Not Uploaded'}
            </p>
          </div>
        </div>
      </div>

      {/* Privacy Pledge Banner */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3 text-xs text-slate-300">
        <EyeOff className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-slate-200">Matrimonial Privacy Guarantee</div>
          <p className="text-slate-400">
            Uploaded Government IDs are stored securely and never visible to other users. Only authorized verification staff can access documents to complete checks.
          </p>
        </div>
      </div>

      {/* Document Upload Form */}
      {status === 'NONE' && (
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground font-heading">Verify Government Identity</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-medium text-slate-700">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full bg-slate-950 border border-border rounded px-3 py-2 text-slate-200"
              >
                <option value="PASSPORT">Passport (Global)</option>
                <option value="NATIONAL_ID">National ID Card</option>
                <option value="DRIVING_LICENCE">Driving Licence</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-medium text-slate-700">Document / ID Number</label>
              <input
                type="text"
                value={docNum}
                onChange={(e) => setDocNum(e.target.value)}
                placeholder="Enter document reference number"
                className="w-full bg-slate-950 border border-border rounded px-3 py-2 text-slate-200"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="font-medium text-slate-700">Upload Front Side Image</label>
            <div className="border border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center gap-2 hover:border-primary/50 transition-colors cursor-pointer bg-slate-950/40">
              <Upload className="h-6 w-6 text-slate-400" />
              <span className="text-[11px] text-slate-400">Drag & drop or click to upload JPEG / PNG</span>
              <Button type="button" size="sm" onClick={() => setFileUploaded(true)} variant="outline" className="text-xs">
                {fileUploaded ? '✓ Document Loaded' : 'Select File'}
              </Button>
            </div>
          </div>

          <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white font-medium text-xs">
            Submit Document for Verification
          </Button>
        </form>
      )}

      {status === 'PENDING' && (
        <div className="p-8 text-center bg-card border border-border rounded-xl space-y-3">
          <AlertCircle className="h-8 w-8 text-amber-500 mx-auto" />
          <h2 className="text-sm font-semibold text-slate-800">Verification Pending</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Your government document has been uploaded successfully. Verification Team moderators are currently checking your details against your profile. You will be notified shortly!
          </p>
        </div>
      )}
    </div>
  );
}
