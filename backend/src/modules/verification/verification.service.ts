import { randomUUID } from 'crypto';
import { getServiceRoleClient, getUserClient } from '../../config/supabase';
import { AppError, ConflictError, NotFoundError, ValidationError } from '../../errors/AppError';
import * as repo from '../../repositories/verification.repository';
import * as notifications from '../notifications/notification.service';
import { livenessProvider } from './verification.provider';
import { safeReasonMessage } from './verification.mapper';
import {
  AdminVerificationQueueItem,
  DocumentTypeCode,
  ReviewAction,
  SubmitVerificationResponse,
  VerificationStatusResponse,
} from './verification.types';
import { AdminQueueQuery, ReviewInput, SubmitVerificationInput } from './verification.validation';
import { fetchUsersByIds } from '../../repositories/matching.repository';

const BUCKET = 'verification-documents';
const ADMIN_SIGNED_URL_EXPIRY_SECONDS = 300; // short — minimizes exposure window for identity documents, per the Checkpoint 3B storage design

const NOT_YET_REVIEWED = new Set(['PENDING', 'UNDER_REVIEW']);
const RESUBMITTABLE_FROM = new Set(['REJECTED', 'RESUBMIT']);

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // matches the verification-documents bucket's file_size_limit

interface UploadFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
}

function validateFile(file: UploadFile | undefined, label: string, required: boolean): void {
  if (!file) {
    if (required) throw new ValidationError(`${label} is required`);
    return;
  }
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    throw new ValidationError(`${label} must be JPEG, PNG, or PDF`);
  }
  if (file.buffer.length > MAX_FILE_BYTES) {
    throw new ValidationError(`${label} exceeds the 10MB size limit`);
  }
}

/**
 * Submission (VERIF.001). Uses the CALLER's own client for both storage
 * upload and the DB write — storage RLS ("owner upload") and the DB's
 * "Users submit verification"/"Users resubmit own verification" policies
 * are what actually enforce that a user can only write their own case.
 * No service-role is used here.
 */
export async function submitVerification(
  accessToken: string,
  userId: string,
  input: SubmitVerificationInput,
  files: { front?: UploadFile; back?: UploadFile; selfie?: UploadFile },
): Promise<SubmitVerificationResponse> {
  validateFile(files.front, 'Front image', true);
  validateFile(files.back, 'Back image', false);
  validateFile(files.selfie, 'Selfie image', true);

  const client = getUserClient(accessToken);
  const existing = await repo.findOwnVerification(client, userId);

  if (existing) {
    if (NOT_YET_REVIEWED.has(existing.status)) {
      throw new ConflictError('Your verification is already awaiting review');
    }
    if (existing.status === 'APPROVED') {
      throw new ConflictError('Your identity is already verified');
    }
    if (!RESUBMITTABLE_FROM.has(existing.status)) {
      throw new AppError('Verification cannot be resubmitted from its current state', 409, 'CONFLICT');
    }
  }

  const folder = `${userId}/${randomUUID()}`;
  const upload = async (file: UploadFile, name: string): Promise<string> => {
    const extension = file.mimetype === 'application/pdf' ? 'pdf' : file.mimetype === 'image/png' ? 'png' : 'jpg';
    const key = `${folder}-${name}.${extension}`;
    const { error } = await client.storage.from(BUCKET).upload(key, file.buffer, { contentType: file.mimetype, upsert: false });
    if (error) throw new AppError(`Failed to upload ${name} image`, 500, 'UPLOAD_FAILED');
    return key;
  };

  const frontKey = await upload(files.front!, 'front');
  const backKey = files.back ? await upload(files.back, 'back') : null;
  const selfieKey = await upload(files.selfie!, 'selfie');

  // Honest, not faked: no real provider exists, so this always reports
  // unavailable — see verification.provider.ts. liveness_verified is never
  // set true by this submission path.
  const liveness = await livenessProvider.checkLiveness(selfieKey);

  const fields = {
    document_type_code: input.documentTypeCode,
    document_number: input.documentNumber,
    front_image_url: frontKey,
    back_image_url: backKey,
    selfie_url: selfieKey,
    liveness_verified: liveness.verified,
    status: 'PENDING',
    verification_level: 0,
    submitted_at: new Date().toISOString(),
    reviewed_at: null,
    reviewed_by: null,
    rejection_reason_code: null,
    admin_note: null,
  };

  let row;
  try {
    row = existing ? await repo.updateOwnVerification(client, userId, fields) : await repo.insertVerification(client, userId, fields);
  } catch (err) {
    // Defense against a true race, same class of issue and same fix as
    // Interests' sendInterest (Checkpoint 4C): two requests both pass the
    // `existing` check above before either INSERT commits. The DB's
    // UNIQUE(user_id) constraint is the actual backstop — this translates
    // that into the same clean 409 the sequential path already returns,
    // instead of a raw 500.
    const pgError = err as { code?: string };
    if (pgError?.code === '23505') {
      throw new ConflictError('Your verification is already awaiting review');
    }
    throw err;
  }

  return { id: row.id, userId: row.user_id, level: row.verification_level, status: row.status as SubmitVerificationResponse['status'], submittedAt: row.submitted_at };
}

export async function getStatus(accessToken: string, userId: string): Promise<VerificationStatusResponse> {
  const client = getUserClient(accessToken);
  const row = await repo.findOwnVerification(client, userId);

  if (!row) {
    return { level: 0, status: 'NOT_STARTED', documents: [], rejectionReason: null, adminNote: null };
  }

  return {
    level: row.verification_level,
    status: row.status as VerificationStatusResponse['status'],
    documents: [
      {
        id: row.id,
        documentTypeCode: row.document_type_code as DocumentTypeCode,
        status: row.status as VerificationStatusResponse['documents'][number]['status'],
        submittedAt: row.submitted_at,
        reviewedAt: row.reviewed_at,
      },
    ],
    rejectionReason: safeReasonMessage(row.rejection_reason_code),
    // Documented tension (see docs/CHECKPOINT-4F-VERIFICATION.md): VERIF.002
    // documents this field, but instruction 10 warns against exposing raw
    // internal notes. Returned as-is because there is no schema distinction
    // between an internal and member-facing note — admins must be trained
    // to write member-safe notes here, or a future schema split
    // (admin_note vs internal_note) should be considered.
    adminNote: row.admin_note,
  };
}

// ---------------------------------------------------------------------------
// Admin review (ADM.004 / ADM.005) — minimum verification-review APIs only
// ---------------------------------------------------------------------------

export async function adminListQueue(accessToken: string, query: AdminQueueQuery): Promise<{ items: AdminVerificationQueueItem[]; total: number }> {
  // Admin's OWN client — RLS ("Admins view all verification") is what
  // actually grants this, not an elevated role check performed here.
  const client = getUserClient(accessToken);

  const { rows, total } = await repo.listPendingQueue(client, {
    documentType: query.documentType,
    page: query.page,
    pageSize: query.pageSize,
  });

  if (rows.length === 0) return { items: [], total };

  const userIds = rows.map((r) => r.user_id);
  const usersMap = await fetchUsersByIds(client, userIds);

  const items = await Promise.all(
    rows.map(async (row) => {
      const user = usersMap.get(row.user_id);
      const [front, selfie] = await Promise.all([
        client.storage.from(BUCKET).createSignedUrl(row.front_image_url, ADMIN_SIGNED_URL_EXPIRY_SECONDS),
        client.storage.from(BUCKET).createSignedUrl(row.selfie_url, ADMIN_SIGNED_URL_EXPIRY_SECONDS),
      ]);

      return {
        id: row.id,
        userId: row.user_id,
        userName: [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || 'Member',
        documentType: row.document_type_code as DocumentTypeCode,
        frontImageUrl: front.data?.signedUrl ?? '',
        selfieUrl: selfie.data?.signedUrl ?? '',
        submittedAt: row.submitted_at,
        status: row.status as AdminVerificationQueueItem['status'],
      };
    }),
  );

  return { items, total };
}

const ACTION_TO_STATUS: Record<ReviewAction, string> = {
  APPROVE: 'APPROVED',
  REJECT: 'REJECTED',
  REQUEST_RESUBMIT: 'RESUBMIT',
};

const ACTION_TO_AUDIT: Record<ReviewAction, string> = {
  APPROVE: 'APPROVE_VERIFICATION',
  REJECT: 'REJECT_VERIFICATION',
  REQUEST_RESUBMIT: 'REQUEST_VERIFICATION_RESUBMIT',
};

export async function adminReview(accessToken: string, adminId: string, verificationId: string, input: ReviewInput): Promise<void> {
  const client = getUserClient(accessToken);

  const row = await repo.findById(client, verificationId);
  if (!row) {
    throw new NotFoundError('Verification case not found');
  }
  if (!NOT_YET_REVIEWED.has(row.status)) {
    throw new ConflictError(`This verification is not awaiting review (current status: ${row.status})`);
  }

  const newStatus = ACTION_TO_STATUS[input.action];
  const fields = {
    status: newStatus,
    reviewed_at: new Date().toISOString(),
    reviewed_by: adminId,
    rejection_reason_code: input.action === 'APPROVE' ? null : input.reasonCode,
    admin_note: input.adminNote ?? null,
  };

  // Optimistic-concurrency guard: the WHERE clause requires status still
  // equals what we just read. If a second admin already reviewed this case
  // between the read above and this write, zero rows match and `updated` is
  // null — this prevents APPROVED+REJECTED ever coexisting from a race
  // (see the Checkpoint 4F concurrency test).
  const updated = await repo.reviewVerification(client, verificationId, row.status, fields);
  if (!updated) {
    throw new ConflictError('This verification was already reviewed by another admin');
  }

  // Audit trail: service-role is the ONLY client that can insert into
  // audit_logs ("Service role logs audit events" — migration
  // 20260812000800). This is the single, narrow, documented exception in
  // this module — the actual review WRITE above already happened through
  // the admin's own RLS-scoped client; this insert only records that it
  // happened, and cannot be skipped or forged by a member because members
  // have no path to this code at all (requireScope gates the route).
  await getServiceRoleClient()
    .from('audit_logs')
    .insert({
      admin_id: adminId,
      action: ACTION_TO_AUDIT[input.action],
      entity_type: 'verification_documents',
      entity_id: verificationId,
      old_value: { status: row.status },
      new_value: { status: newStatus, reasonCode: input.reasonCode ?? null },
    })
    .then(({ error }) => {
      if (error) throw new AppError('Failed to write audit log', 500, 'AUDIT_LOG_FAILED');
    });

  const safeReason = input.reasonCode ? safeReasonMessage(input.reasonCode) ?? 'Your verification could not be completed.' : '';
  if (input.action === 'APPROVE') {
    await notifications.emitVerificationApproved(row.user_id);
  } else if (input.action === 'REJECT') {
    await notifications.emitVerificationRejected(row.user_id, safeReason);
  } else {
    await notifications.emitVerificationResubmissionRequired(row.user_id, safeReason);
  }
}
