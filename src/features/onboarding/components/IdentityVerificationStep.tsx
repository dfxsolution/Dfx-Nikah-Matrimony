'use client';

import React, { useState } from 'react';
import { useVerificationStatus, useSubmitVerification } from '@/features/verification/hooks/useVerificationQueries';
import { DocumentTypeCode } from '@/features/verification/api/verificationApi';
import {
  Lock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { MediaUploader } from '@/features/profile-forms/components/MediaUploader';

interface IdentityVerificationStepProps {
  onNext: () => void;
  onSkip?: () => void;
}

const DOCUMENT_TYPES: Array<{ type: DocumentTypeCode; label: string }> = [
  { type: 'PASSPORT', label: 'Passport' },
  { type: 'NATIONAL_ID', label: 'National ID' },
  { type: 'DRIVING_LICENSE', label: 'Driving License' },
];

/**
 * Real backend-backed identity verification (Stage 8). The old 3-level
 * flow (email/phone → selfie/liveness → govt ID, each a separate "level")
 * never existed as separate backend steps — the real POST /verification/submit
 * always took document type/number + front/back/selfie together in ONE call.
 * This component already collected all of that in one form, so its visual
 * structure is kept as-is; only the data source and status states change to
 * match the backend's real state machine (none → PENDING → APPROVED/
 * REJECTED/RESUBMIT). There is no liveness claim anywhere below — the
 * backend has no configured liveness provider and never sets
 * liveness_verified=true; selfies are recorded as submitted only.
 */
export function IdentityVerificationStep({ onNext, onSkip }: IdentityVerificationStepProps) {
  const { data: verification, isLoading: isStatusLoading } = useVerificationStatus();
  const submitMutation = useSubmitVerification();

  const [documentType, setDocumentType] = useState<DocumentTypeCode>('PASSPORT');
  const [documentNumber, setDocumentNumber] = useState<string>('');
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [frontPreview, setFrontPreview] = useState<string>('');
  const [backFile, setBackFile] = useState<File | null>(null);
  const [backPreview, setBackPreview] = useState<string>('');
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  // Lets the user re-open the upload form from a REJECTED/RESUBMIT status —
  // the backend accepts a fresh POST /verification/submit from either state
  // (see verification.service.ts::RESUBMITTABLE_FROM); this is a pure UI
  // toggle, not a fabricated status change.
  const [isResubmitting, setIsResubmitting] = useState(false);

  const status = verification?.status ?? 'NOT_STARTED';

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontFile) {
      setErrorMsg('Please upload a clear image of the front of your government ID.');
      return;
    }
    if (!selfieFile) {
      setErrorMsg('Please upload a live selfie photo.');
      return;
    }
    if (!documentNumber.trim()) {
      setErrorMsg('Please enter your document number.');
      return;
    }

    setErrorMsg(null);

    try {
      await submitMutation.mutateAsync({
        documentTypeCode: documentType,
        documentNumber: documentNumber.trim(),
        front: frontFile,
        back: backFile ?? undefined,
        selfie: selfieFile,
      });
      setIsResubmitting(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'An error occurred submitting identity verification documents. Please try again.');
    }
  };

  if (isStatusLoading) {
    return (
      <div className="max-w-2xl mx-auto py-12 flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  const showForm = status === 'NOT_STARTED' || isResubmitting;

  return (
    <div className="space-y-6 max-w-2xl mx-auto font-sans">

      {/* Privacy Assurance Banner */}
      <div className="bg-primary/5 border border-primary/15 rounded-2xl p-4 flex items-start gap-3 text-xs">
        <Lock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-foreground block">Bank-Grade Identity Privacy</span>
          <p className="text-muted-foreground leading-relaxed">
            Your government ID and selfie are stored in private, encrypted storage and used strictly for identity verification. They are <strong className="text-foreground">never displayed on your public profile</strong> or shared with other members.
          </p>
        </div>
      </div>

      {/* STATE 1: APPROVED */}
      {!showForm && status === 'APPROVED' && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 text-center space-y-4">
          <div className="h-12 w-12 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-6 w-6 stroke-[3px]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-heading font-black text-lg text-emerald-950">Identity Verified</h3>
            <p className="text-xs text-emerald-800">
              Alhamdulillah! Your identity has been verified by our compliance team. You have earned the Verified Member Badge.
            </p>
          </div>
          <Button onClick={onNext} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold px-6 h-10">
            Continue Profile Setup &rarr;
          </Button>
        </div>
      )}

      {/* STATE 2: PENDING / UNDER_REVIEW */}
      {!showForm && (status === 'PENDING' || status === 'UNDER_REVIEW') && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-bold text-base text-amber-950">Verification Under Review</h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-amber-500/20 text-amber-800 rounded-full">
                  PENDING REVIEW
                </span>
              </div>
              <p className="text-xs text-amber-800 mt-0.5">
                Submitted on {verification?.documents[0]?.submittedAt ? new Date(verification.documents[0].submittedAt).toLocaleDateString() : 'today'}. Review typically takes under 24 hours.
              </p>
            </div>
          </div>

          <div className="bg-white/80 p-4 rounded-xl space-y-2 text-xs border border-amber-500/15">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Submitted Document</span>
              <strong className="text-foreground font-mono">{verification?.documents[0]?.documentTypeCode}</strong>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Selfie</span>
              {/* Honest — no liveness provider is configured today; the
                  selfie is recorded as submitted only, never claimed as
                  biometrically verified (instruction 9). */}
              <strong className="text-foreground flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" /> Submitted</strong>
            </div>
          </div>

          <p className="text-xs text-muted-foreground italic">
            You can continue building your profile while our team verifies your submission.
          </p>

          <div className="flex justify-end pt-2">
            <Button onClick={onNext} className="bg-primary text-white rounded-full text-xs font-bold px-6 h-10">
              Proceed to Next Step &rarr;
            </Button>
          </div>
        </div>
      )}

      {/* STATE 3: REJECTED / RESUBMIT */}
      {!showForm && (status === 'REJECTED' || status === 'RESUBMIT') && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-6 w-6 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-heading font-bold text-base text-rose-950">Action Required: Document Resubmission</h3>
              {/* Backend's own safe, mapped, user-facing message (never the raw reasonCode — instruction 13). */}
              <p className="text-xs text-rose-800 leading-relaxed">
                {verification?.rejectionReason || 'Verification could not be completed. Please resubmit clear, valid documents.'}
              </p>
              {verification?.adminNote && (
                <p className="text-xs text-rose-700/80 italic">{verification.adminNote}</p>
              )}
            </div>
          </div>

          <Button
            onClick={() => setIsResubmitting(true)}
            className="bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold gap-1.5 h-9 px-5"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Re-upload Identity Document
          </Button>
        </div>
      )}

      {/* STATE 4: NOT STARTED / RESUBMITTING FORM (UPLOAD FLOW) */}
      {showForm && (
        <form onSubmit={handleFormSubmit} className="space-y-6 bg-white p-6 rounded-3xl border border-border/40 shadow-xs">

          {errorMsg && (
            <div className="p-3 bg-destructive/10 text-destructive text-xs rounded-xl flex items-center gap-2 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Document Type Selector */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-foreground">Select Government-Issued ID Type</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DOCUMENT_TYPES.map((item) => (
                <button
                  type="button"
                  key={item.type}
                  onClick={() => setDocumentType(item.type)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    documentType === item.type
                      ? 'bg-primary text-white border-primary shadow-xs'
                      : 'bg-white text-muted-foreground border-border/40 hover:bg-muted'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Document Number */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-foreground">Document Number</Label>
            <input
              type="text"
              value={documentNumber}
              onChange={(e) => setDocumentNumber(e.target.value)}
              placeholder="Enter your document reference number"
              className="w-full h-10 px-3 rounded-xl border border-border/60 bg-[#FCF9F7] text-xs outline-none focus:border-primary/50"
            />
          </div>

          {/* Upload Front of Document */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-foreground flex items-center justify-between">
              <span>Front of {documentType.replace('_', ' ')} (Photo ID)</span>
              <span className="text-[10px] text-muted-foreground font-normal">Clear &amp; uncropped</span>
            </Label>
            {frontPreview ? (
              <div className="relative h-40 rounded-2xl overflow-hidden border border-emerald-500/30 bg-muted group">
                <img src={frontPreview} alt="ID Front" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => { setFrontFile(null); setFrontPreview(''); }}
                    className="text-xs rounded-full h-8"
                  >
                    Remove Photo
                  </Button>
                </div>
              </div>
            ) : (
              <MediaUploader
                maxFiles={1}
                onUpload={async (file) => {
                  setFrontFile(file);
                  setFrontPreview(URL.createObjectURL(file));
                }}
              />
            )}
          </div>

          {/* Upload Back of Document (If applicable) */}
          {(documentType === 'NATIONAL_ID' || documentType === 'DRIVING_LICENSE') && (
            <div className="space-y-2">
              <Label className="text-xs font-bold text-foreground">Back of {documentType.replace('_', ' ')} (optional)</Label>
              {backPreview ? (
                <div className="relative h-40 rounded-2xl overflow-hidden border border-emerald-500/30 bg-muted group">
                  <img src={backPreview} alt="ID Back" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => { setBackFile(null); setBackPreview(''); }}
                      className="text-xs rounded-full h-8"
                    >
                      Remove Photo
                    </Button>
                  </div>
                </div>
              ) : (
                <MediaUploader
                  maxFiles={1}
                  onUpload={async (file) => {
                    setBackFile(file);
                    setBackPreview(URL.createObjectURL(file));
                  }}
                />
              )}
            </div>
          )}

          {/* Selfie Photo — NOT marketed as a liveness check. The backend
              has no configured liveness provider; this is a photo upload
              for manual comparison only (instruction 9). */}
          <div className="space-y-2 pt-2 border-t border-border/20">
            <Label className="text-xs font-bold text-foreground flex items-center justify-between">
              <span>Selfie Photo (For Manual Comparison)</span>
              <span className="text-[10px] text-muted-foreground font-normal">Face forward, no glasses</span>
            </Label>
            {selfiePreview ? (
              <div className="relative h-40 rounded-2xl overflow-hidden border border-emerald-500/30 bg-muted group">
                <img src={selfiePreview} alt="Selfie" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => { setSelfieFile(null); setSelfiePreview(''); }}
                    className="text-xs rounded-full h-8"
                  >
                    Retake Selfie
                  </Button>
                </div>
              </div>
            ) : (
              <MediaUploader
                maxFiles={1}
                onUpload={async (file) => {
                  setSelfieFile(file);
                  setSelfiePreview(URL.createObjectURL(file));
                }}
              />
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-border/30">
            {onSkip ? (
              <button
                type="button"
                onClick={onSkip}
                className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
              >
                Skip for now
              </button>
            ) : <div />}

            <Button
              type="submit"
              disabled={submitMutation.isPending}
              className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold px-8 h-11 shadow-sm"
            >
              {submitMutation.isPending ? 'Submitting Documents...' : 'Submit Verification'}
            </Button>
          </div>
        </form>
      )}

    </div>
  );
}
