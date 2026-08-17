import { getUserClient } from '../../config/supabase';
import { AuthorizationError, ConflictError, NotFoundError, ValidationError } from '../../errors/AppError';
import * as interestsRepo from '../../repositories/interests.repository';
import { findProfileById } from '../../repositories/matching.repository';
import * as notifications from '../notifications/notification.service';
import { RelationshipResponse, RelationshipStatus } from './interests.types';

/**
 * Sending an interest when the reverse direction is already PENDING is
 * treated as MUTUAL ACCEPTANCE — both users become ACCEPTED on that single
 * existing row rather than creating a second parallel row. This mirrors
 * natural matrimonial-app UX (order of who acted first shouldn't matter)
 * and avoids two independent PENDING rows ever representing the same
 * relationship. Documented decision, not from the API spec, which is silent
 * on this case.
 */
export async function sendInterest(accessToken: string, callerId: string, targetUserId: string): Promise<{ interestId: string; matched: boolean }> {
  if (callerId === targetUserId) {
    throw new ValidationError('You cannot send an interest to yourself');
  }

  const client = getUserClient(accessToken);

  // "Can only send an interest to someone whose profile you can currently
  // see" — reuses the same RLS-backed visibility check as the feed, so this
  // is DB-enforced, not an app-level assumption.
  const targetProfile = await findProfileById(client, targetUserId);
  if (!targetProfile) {
    throw new NotFoundError('Profile not found');
  }

  const existing = await interestsRepo.findBetween(client, callerId, targetUserId);

  if (!existing) {
    try {
      const created = await interestsRepo.insert(client, callerId, targetUserId);
      // Emitted only after the interest row actually committed.
      await notifications.emitInterestReceived(targetUserId, callerId);
      return { interestId: created.id, matched: false };
    } catch (err) {
      // Defense against a true race: two requests both pass the check above
      // before either INSERT commits. The DB's UNIQUE(from_user_id,
      // to_user_id) constraint (migration 20260812000300) is the actual
      // backstop — this just translates that into the same clean 409 the
      // sequential path already returns, instead of a raw 500.
      const pgError = err as { code?: string };
      if (pgError?.code === '23505') {
        throw new ConflictError('Interest already sent');
      }
      throw err;
    }
  }

  if (existing.status === 'BLOCKED') {
    throw new AuthorizationError('Cannot send an interest to this user');
  }

  if (existing.status === 'ACCEPTED') {
    throw new ConflictError('You are already matched with this user');
  }

  if (existing.status === 'PENDING') {
    if (existing.from_user_id === callerId) {
      throw new ConflictError('Interest already sent');
    }
    // Reverse-direction PENDING exists — mutual acceptance.
    const updated = await interestsRepo.updateStatus(client, existing.id, 'ACCEPTED', { responded_at: new Date().toISOString() });
    await notifications.emitNewMatch(callerId, targetUserId);
    return { interestId: updated.id, matched: true };
  }

  // REJECTED or WITHDRAWN — allow retrying by reusing the same row (the
  // UNIQUE(from_user_id, to_user_id) constraint means a second INSERT in
  // the same direction would fail; re-sending must be an UPDATE). If the
  // previous row was in the OPPOSITE direction, flip it back to this
  // caller's direction by updating from/to as well.
  const updated = await interestsRepo.updateStatus(client, existing.id, 'PENDING', {
    from_user_id: callerId,
    to_user_id: targetUserId,
    responded_at: null,
  });
  await notifications.emitInterestReceived(targetUserId, callerId);
  return { interestId: updated.id, matched: false };
}

export async function acceptInterest(accessToken: string, callerId: string, interestId: string): Promise<{ conversationId: string | null }> {
  const client = getUserClient(accessToken);
  const interest = await interestsRepo.findById(client, interestId);
  if (!interest) {
    throw new NotFoundError('Interest not found');
  }
  if (interest.to_user_id !== callerId) {
    throw new AuthorizationError('Only the recipient can accept this interest');
  }
  if (interest.status !== 'PENDING') {
    throw new ConflictError(`Interest is not pending (current status: ${interest.status})`);
  }

  await interestsRepo.updateStatus(client, interestId, 'ACCEPTED', { responded_at: new Date().toISOString() });

  // Recipient is the ORIGINAL SENDER, derived from the interest row itself —
  // never from the request.
  await notifications.emitInterestAccepted(interest.from_user_id, callerId);

  // conversationId is intentionally null — Messaging is out of scope for
  // this checkpoint (see Checkpoint 4C pre-coding audit, discrepancy #1).
  return { conversationId: null };
}

export async function rejectInterest(accessToken: string, callerId: string, interestId: string): Promise<void> {
  const client = getUserClient(accessToken);
  const interest = await interestsRepo.findById(client, interestId);
  if (!interest) {
    throw new NotFoundError('Interest not found');
  }
  if (interest.to_user_id !== callerId) {
    throw new AuthorizationError('Only the recipient can reject this interest');
  }
  if (interest.status !== 'PENDING') {
    throw new ConflictError(`Interest is not pending (current status: ${interest.status})`);
  }

  // DELETE verb used per docs (INTEREST.003), but implemented as a status
  // transition, not a row deletion — preserves history, consistent with
  // this table's design (soft states, not hard deletes).
  await interestsRepo.updateStatus(client, interestId, 'REJECTED', { responded_at: new Date().toISOString() });

  await notifications.emitInterestDeclined(interest.from_user_id, callerId);
}

/**
 * Not in docs/API-REQUIREMENTS.md — added to address a real, already-wired
 * frontend flow (src/hooks/useMatchActions.ts -> withdrawInterest) found
 * missing from the API inventory during the 4C pre-coding audit. Flagged
 * explicitly in that report, not silently invented.
 */
export async function withdrawInterest(accessToken: string, callerId: string, interestId: string): Promise<void> {
  const client = getUserClient(accessToken);
  const interest = await interestsRepo.findById(client, interestId);
  if (!interest) {
    throw new NotFoundError('Interest not found');
  }
  if (interest.from_user_id !== callerId) {
    throw new AuthorizationError('Only the sender can withdraw this interest');
  }
  if (interest.status !== 'PENDING') {
    throw new ConflictError(`Only a pending interest can be withdrawn (current status: ${interest.status})`);
  }

  await interestsRepo.updateStatus(client, interestId, 'WITHDRAWN', { responded_at: new Date().toISOString() });
}

/** Restricted to the sender — shortlisting is "save this person I showed interest in", not receiver-side. */
export async function toggleShortlist(accessToken: string, callerId: string, interestId: string, action: 'add' | 'remove'): Promise<boolean> {
  const client = getUserClient(accessToken);
  const interest = await interestsRepo.findById(client, interestId);
  if (!interest) {
    throw new NotFoundError('Interest not found');
  }
  if (interest.from_user_id !== callerId) {
    throw new AuthorizationError('Only the sender can shortlist this interest');
  }

  const updated = await interestsRepo.setShortlisted(client, interestId, action === 'add');
  return updated.is_shortlisted;
}

export async function getRelationshipStatus(accessToken: string, callerId: string, targetUserId: string): Promise<RelationshipResponse> {
  if (callerId === targetUserId) {
    throw new ValidationError('Cannot check relationship status with yourself');
  }

  const client = getUserClient(accessToken);
  const interest = await interestsRepo.findBetween(client, callerId, targetUserId);

  let status: RelationshipStatus = 'NO_INTEREST';
  let direction: 'SENT' | 'RECEIVED' | null = null;
  let canMessage = false;
  let canViewGallery = false;
  let canViewContactInfo = false;

  if (interest) {
    direction = interest.from_user_id === callerId ? 'SENT' : 'RECEIVED';

    if (interest.status === 'ACCEPTED') {
      status = 'ACCEPTED';
      canMessage = true;
      canViewGallery = true;
      canViewContactInfo = true;
    } else if (interest.status === 'BLOCKED') {
      status = 'BLOCKED';
    } else if (interest.status === 'PENDING') {
      status = 'INTEREST_SENT';
    }
    // REJECTED / WITHDRAWN fall through to the NO_INTEREST default.
  }

  return {
    targetUserId,
    status,
    direction: status === 'NO_INTEREST' ? null : direction,
    interestId: interest?.id ?? null,
    permissions: { canMessage, canViewGallery, canViewContactInfo },
  };
}
