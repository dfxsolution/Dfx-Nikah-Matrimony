'use client';

import React, { useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { useVerificationStore } from '@/stores/verification.store';
import { mockVerificationAdapter } from '@/services/verification/mockVerificationAdapter';
import { VerificationDocument, VerificationStatus } from '@/services/verification/verificationAdapter.interface';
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

export function IdentityVerificationStep({ onNext, onSkip }: IdentityVerificationStepProps) {
  const { user } = useAuth();
  const userId = user?.id || 'usr-current';
  const userName = user?.name || 'Ayesha Rahman';

  const userVerification = useVerificationStore((state) => state.getUserVerification(userId));

  const [documentType, setDocumentType] = useState<'PASSPORT' | 'NATIONAL_ID' | 'DRIVERS_LICENSE' | 'OTHER'>('PASSPORT');
  const [frontImage, setFrontImage] = useState<string>('');
  const [backImage, setBackImage] = useState<string>('');
  const [selfieImage, setSelfieImage] = useState<string>('');
  const [documentNumber, setDocumentNumber] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const status: VerificationStatus = userVerification ? userVerification.status : 'NOT_STARTED';

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontImage) {
      setErrorMsg('Please upload a clear image of the front of your government ID.');
      return;
    }
    if (!selfieImage) {
      setErrorMsg('Please upload or capture a live selfie for liveness matching.');
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      await mockVerificationAdapter.submitLevel3GovernmentId(
        userId,
        documentType,
        documentNumber || 'SUBMITTED',
        frontImage,
        backImage || undefined,
        selfieImage,
        userName
      );
    } catch {
      setErrorMsg('An error occurred submitting identity verification documents. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Human readable rejection reasons
  const getRejectionReasonText = (doc?: VerificationDocument) => {
    if (doc?.rejectionReason) return doc.rejectionReason;
    switch (doc?.rejectionReasonCode) {
      case 'DOCUMENT_UNCLEAR': return 'The uploaded government ID image is blurry or illegible. Please submit a clearer photo.';
      case 'DOCUMENT_EXPIRED': return 'The submitted identity document appears to be expired.';
      case 'SELFIE_MISMATCH': return 'The selfie photo does not match the facial photo on the submitted document.';
      case 'INVALID_DOCUMENT': return 'The submitted document type is unsupported or invalid.';
      default: return 'Verification could not be completed. Please resubmit clear, valid documents.';
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto font-sans">
      
      {/* Privacy Assurance Banner */}
      <div className="bg-primary/5 border border-primary/15 rounded-2xl p-4 flex items-start gap-3 text-xs">
        <Lock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold text-foreground block">Bank-Grade Identity Privacy</span>
          <p className="text-muted-foreground leading-relaxed">
            Your government ID and selfie are encrypted end-to-end and used strictly for identity verification. They are <strong className="text-foreground">never displayed on your public profile</strong> or shared with other members.
          </p>
        </div>
      </div>

      {/* STATE 1: APPROVED / VERIFIED */}
      {(status === 'APPROVED' || status === 'VERIFIED') && (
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

      {/* STATE 2: UNDER REVIEW / PENDING */}
      {status === 'UNDER_REVIEW' && (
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
                Submitted on {userVerification?.submittedAt ? new Date(userVerification.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'today'}. Review typically takes under 24 hours.
              </p>
            </div>
          </div>

          <div className="bg-white/80 p-4 rounded-xl space-y-2 text-xs border border-amber-500/15">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Submitted Document</span>
              <strong className="text-foreground font-mono">{userVerification?.documentTypeCode}</strong>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Selfie Match</span>
              <strong className="text-emerald-700 flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /> Liveness Passed</strong>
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

      {/* STATE 3: REJECTED / RESUBMISSION REQUIRED */}
      {(status === 'REJECTED' || status === 'RESUBMISSION_REQUIRED') && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-6 w-6 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="font-heading font-bold text-base text-rose-950">Action Required: Document Resubmission</h3>
              <p className="text-xs text-rose-800 leading-relaxed">
                {getRejectionReasonText(userVerification)}
              </p>
            </div>
          </div>

          <Button 
            onClick={() => useVerificationStore.setState((s) => ({
              userVerifications: {
                ...s.userVerifications,
                [userId]: { ...userVerification!, status: 'NOT_STARTED' }
              }
            }))}
            className="bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold gap-1.5 h-9 px-5"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Re-upload Identity Document
          </Button>
        </div>
      )}

      {/* STATE 4: NOT STARTED FORM (UPLOAD / CAPTURE FLOW) */}
      {(status === 'NOT_STARTED' || status === 'UNVERIFIED') && (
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { type: 'PASSPORT', label: 'Passport' },
                { type: 'NATIONAL_ID', label: 'National ID' },
                { type: 'DRIVERS_LICENSE', label: 'Driving License' },
                { type: 'OTHER', label: 'Other Photo ID' },
              ].map((item) => (
                <button
                  type="button"
                  key={item.type}
                  onClick={() => setDocumentType(item.type as typeof documentType)}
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

          {/* Upload Front of Document */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-foreground flex items-center justify-between">
              <span>Front of {documentType.replace('_', ' ')} (Photo ID)</span>
              <span className="text-[10px] text-muted-foreground font-normal">Clear &amp; uncropped</span>
            </Label>
            {frontImage ? (
              <div className="relative h-40 rounded-2xl overflow-hidden border border-emerald-500/30 bg-muted group">
                <img src={frontImage} alt="ID Front" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button 
                    type="button" 
                    variant="destructive" 
                    size="sm"
                    onClick={() => setFrontImage('')} 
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
                  const fakeUrl = URL.createObjectURL(file);
                  setFrontImage(fakeUrl);
                }}
              />
            )}
          </div>

          {/* Upload Back of Document (If applicable) */}
          {(documentType === 'NATIONAL_ID' || documentType === 'DRIVERS_LICENSE') && (
            <div className="space-y-2">
              <Label className="text-xs font-bold text-foreground">Back of {documentType.replace('_', ' ')}</Label>
              {backImage ? (
                <div className="relative h-40 rounded-2xl overflow-hidden border border-emerald-500/30 bg-muted group">
                  <img src={backImage} alt="ID Back" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      type="button" 
                      variant="destructive" 
                      size="sm"
                      onClick={() => setBackImage('')} 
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
                    const fakeUrl = URL.createObjectURL(file);
                    setBackImage(fakeUrl);
                  }}
                />
              )}
            </div>
          )}

          {/* Live Selfie / Liveness Photo */}
          <div className="space-y-2 pt-2 border-t border-border/20">
            <Label className="text-xs font-bold text-foreground flex items-center justify-between">
              <span>Live Selfie Photo (For Facial Matching)</span>
              <span className="text-[10px] text-muted-foreground font-normal">Face forward, no glasses</span>
            </Label>
            {selfieImage ? (
              <div className="relative h-40 rounded-2xl overflow-hidden border border-emerald-500/30 bg-muted group">
                <img src={selfieImage} alt="Selfie" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button 
                    type="button" 
                    variant="destructive" 
                    size="sm"
                    onClick={() => setSelfieImage('')} 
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
                  const fakeUrl = URL.createObjectURL(file);
                  setSelfieImage(fakeUrl);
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
              disabled={isSubmitting}
              className="bg-primary hover:opacity-95 text-white rounded-full text-xs font-bold px-8 h-11 shadow-sm"
            >
              {isSubmitting ? 'Submitting Documents...' : 'Submit Verification'}
            </Button>
          </div>
        </form>
      )}

    </div>
  );
}
