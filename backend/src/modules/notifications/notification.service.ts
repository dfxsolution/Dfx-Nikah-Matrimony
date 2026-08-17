import { getServiceRoleClient, getUserClient } from '../../config/supabase';
import { NotFoundError } from '../../errors/AppError';
import { logger } from '../../utils/logger';
import * as repo from '../../repositories/notification.repository';
import { fetchPrimaryPhotos, fetchUsersByIds } from '../../repositories/matching.repository';
import { NotificationAction, NotificationResponse, NotificationType } from './notification.types';

/**
 * THE single notification creation service. Every domain (Interests,
 * Messaging today; Verification, Subscriptions, Payments later) emits
 * notifications through the `emit*` helpers below — no module inserts
 * notification rows directly, and no controller contains notification logic.
 *
 * Two invariants hold for every emitter:
 *   1. The RECIPIENT is derived from the business event itself, never from
 *      a request payload. A client cannot address a notification.
 *   2. Emission NEVER fails the originating business operation. A failed
 *      notification insert is logged and swallowed — a member's interest or
 *      message must not be lost because a side-effect write failed. This is
 *      also why emitters are called AFTER the business write has committed:
 *      no notification is ever produced for an operation that failed.
 */

interface EmitInput {
  userId: string;
  type: NotificationType;
  title: string;
  description: string;
  actorId?: string | null;
  deepLink?: string | null;
  priority?: 'high' | 'normal' | 'low';
  metadata?: Record<string, unknown> | null;
}

async function emit(input: EmitInput): Promise<void> {
  try {
    await repo.insertNotification(getServiceRoleClient(), input);
  } catch (error) {
    logger.error('Failed to emit notification', {
      type: input.type,
      recipient: input.userId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

/** Resolves a display name for notification copy without leaking contact details. */
async function actorName(actorId: string): Promise<string> {
  try {
    const users = await fetchUsersByIds(getServiceRoleClient(), [actorId]);
    const user = users.get(actorId);
    return [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || 'A member';
  } catch {
    return 'A member';
  }
}

// ---------------------------------------------------------------------------
// Interest domain emitters — recipient always derived from the interest row
// ---------------------------------------------------------------------------

export async function emitInterestReceived(recipientId: string, senderId: string): Promise<void> {
  const name = await actorName(senderId);
  await emit({
    userId: recipientId,
    type: 'INTEREST_RECEIVED',
    title: 'New Match Interest',
    description: `${name} sent you an interest. View their profile to respond.`,
    actorId: senderId,
    deepLink: `/profile/${senderId}`,
    priority: 'high',
  });
}

export async function emitInterestAccepted(recipientId: string, accepterId: string): Promise<void> {
  const name = await actorName(accepterId);
  await emit({
    userId: recipientId,
    type: 'INTEREST_ACCEPTED',
    title: 'Interest Accepted',
    description: `${name} accepted your interest. You can now start a conversation.`,
    actorId: accepterId,
    deepLink: `/profile/${accepterId}`,
    priority: 'high',
  });
}

/**
 * Notifying the sender of a rejection is a genuine product-sensitivity
 * decision. Implemented because INTEREST_DECLINED exists in the frontend's
 * EventType enum and Checkpoint 4E explicitly lists "interest rejected" as
 * an event source. Copy is deliberately neutral and names no one — it does
 * not identify the rejecting user beyond what the sender already knows.
 */
export async function emitInterestDeclined(recipientId: string, declinerId: string): Promise<void> {
  await emit({
    userId: recipientId,
    type: 'INTEREST_DECLINED',
    title: 'Interest Update',
    description: 'Your interest was not accepted. Keep exploring other matches.',
    actorId: declinerId,
    deepLink: '/matches',
    priority: 'low',
  });
}

/** Mutual acceptance — both parties are notified, each about the other. */
export async function emitNewMatch(userA: string, userB: string): Promise<void> {
  const [nameA, nameB] = await Promise.all([actorName(userA), actorName(userB)]);
  await Promise.all([
    emit({
      userId: userA,
      type: 'NEW_MATCH',
      title: "It's a Match!",
      description: `You and ${nameB} are now matched. Start a conversation.`,
      actorId: userB,
      deepLink: `/profile/${userB}`,
      priority: 'high',
    }),
    emit({
      userId: userB,
      type: 'NEW_MATCH',
      title: "It's a Match!",
      description: `You and ${nameA} are now matched. Start a conversation.`,
      actorId: userA,
      deepLink: `/profile/${userA}`,
      priority: 'high',
    }),
  ]);
}

// ---------------------------------------------------------------------------
// Verification domain emitters (Checkpoint 4F)
// ---------------------------------------------------------------------------

/**
 * Copy is deliberately generic — never the raw reason code, never any
 * document detail. verification.service.ts passes an already-mapped safe
 * message (see verification.mapper.ts safeReasonMessage) as the notification
 * description, not the internal reasonCode.
 */
export async function emitVerificationApproved(userId: string): Promise<void> {
  await emit({
    userId,
    type: 'VERIFICATION_APPROVED',
    title: 'Identity Verified',
    description: 'Your identity verification has been approved.',
    deepLink: '/verification',
    priority: 'high',
  });
}

export async function emitVerificationRejected(userId: string, safeReason: string): Promise<void> {
  await emit({
    userId,
    type: 'VERIFICATION_REJECTED',
    title: 'Verification Update',
    description: safeReason,
    deepLink: '/verification',
    priority: 'high',
  });
}

export async function emitVerificationResubmissionRequired(userId: string, safeReason: string): Promise<void> {
  await emit({
    userId,
    type: 'VERIFICATION_RESUBMISSION_REQUIRED',
    title: 'Resubmission Required',
    description: safeReason,
    deepLink: '/verification',
    priority: 'high',
  });
}

// ---------------------------------------------------------------------------
// Payment domain emitter (Checkpoint 4I)
// ---------------------------------------------------------------------------

/**
 * Called ONLY from the payment activation path (payment.service.ts), and
 * only once per real activation — the caller checks the atomic activation
 * function's `already_processed` flag first, so a duplicate webhook/confirm
 * race never produces two notifications for one payment. Copy never
 * includes any payment identifier, signature, or amount-in-a-specific-
 * currency detail that could look like a real receipt — just the plan name.
 */
export async function emitPaymentSuccess(userId: string, planName: string): Promise<void> {
  await emit({
    userId,
    type: 'PAYMENT_SUCCESS',
    title: 'Payment Successful',
    description: `Your ${planName} subscription is now active.`,
    deepLink: '/premium',
    priority: 'high',
  });
}

// ---------------------------------------------------------------------------
// Messaging domain emitter
// ---------------------------------------------------------------------------

/**
 * One notification per received message. Deliberately NOT aggregated or
 * deduplicated: Checkpoint 4E's guidance is that notifications correspond to
 * actual successful business events and warns against building a dedup
 * system without evidence the product needs one. Whether a burst of messages
 * should collapse into a single notification is a product decision, flagged
 * in the checkpoint report rather than decided here.
 *
 * Message CONTENT is intentionally excluded from the notification body —
 * notification rows are readable in contexts a private message should not
 * be, so only the fact of a message is recorded.
 */
export async function emitMessageReceived(recipientId: string, senderId: string, conversationId: string): Promise<void> {
  const name = await actorName(senderId);
  await emit({
    userId: recipientId,
    type: 'MESSAGE_RECEIVED',
    title: `New Message from ${name}`,
    description: 'You have received a new message.',
    actorId: senderId,
    deepLink: '/messages',
    priority: 'normal',
    metadata: { conversationId },
  });
}

// ---------------------------------------------------------------------------
// Read side (NOTIF.001–004)
// ---------------------------------------------------------------------------

/**
 * Actions are generated from trusted backend templates keyed on the
 * notification type — never stored from, or influenced by, client input.
 * The stored deep_link is likewise always an internal app path produced by
 * an emitter above, never a user-supplied URL.
 */
function buildActions(type: NotificationType, deepLink: string | null): NotificationAction[] {
  if (!deepLink) return [];
  switch (type) {
    case 'INTEREST_RECEIVED':
      return [{ label: 'View Profile', url: deepLink, isPrimary: true }];
    case 'INTEREST_ACCEPTED':
    case 'NEW_MATCH':
      return [{ label: 'View Profile', url: deepLink, isPrimary: true }];
    case 'MESSAGE_RECEIVED':
      return [{ label: 'Open Messages', url: deepLink, isPrimary: true }];
    case 'VERIFICATION_APPROVED':
    case 'VERIFICATION_REJECTED':
    case 'VERIFICATION_RESUBMISSION_REQUIRED':
      return [{ label: 'View Verification Status', url: deepLink, isPrimary: true }];
    case 'PAYMENT_SUCCESS':
      return [{ label: 'View Subscription', url: deepLink, isPrimary: true }];
    default:
      return [];
  }
}

export async function listNotifications(
  accessToken: string,
  userId: string,
  limit: number,
  offset: number,
  unreadOnly: boolean,
): Promise<NotificationResponse[]> {
  const client = getUserClient(accessToken);
  const rows = await repo.listNotifications(client, userId, limit, offset, unreadOnly);
  if (rows.length === 0) return [];

  const actorIds = [...new Set(rows.map((r) => r.actor_id).filter((id): id is string => Boolean(id)))];
  const [usersMap, photosMap] = await Promise.all([
    fetchUsersByIds(client, actorIds),
    fetchPrimaryPhotos(client, actorIds),
  ]);

  return rows.map((row) => {
    const type = row.type as NotificationType;
    const actorUser = row.actor_id ? usersMap.get(row.actor_id) : undefined;

    return {
      id: row.id,
      type,
      title: row.title,
      description: row.description ?? '',
      timestamp: row.created_at,
      isRead: row.is_read,
      isArchived: row.is_archived,
      priority: row.priority as NotificationResponse['priority'],
      actor: row.actor_id
        ? {
            id: row.actor_id,
            name: [actorUser?.first_name, actorUser?.last_name].filter(Boolean).join(' ').trim() || 'A member',
            avatar: photosMap.get(row.actor_id)?.[0] ?? null,
          }
        : null,
      deepLink: row.deep_link,
      actions: buildActions(type, row.deep_link),
    };
  });
}

export async function markNotificationRead(accessToken: string, userId: string, notificationId: string): Promise<void> {
  const client = getUserClient(accessToken);

  // RLS already restricts visibility to the owner, so a foreign id simply
  // isn't found — 404 rather than 403, consistent with every other module
  // (no existence leak). Ownership is never taken from the request.
  const notification = await repo.findById(client, notificationId);
  if (!notification || notification.user_id !== userId) {
    throw new NotFoundError('Notification not found');
  }

  await repo.markRead(client, notificationId);
}

export async function markAllRead(accessToken: string, userId: string): Promise<number> {
  const client = getUserClient(accessToken);
  return repo.markAllRead(client, userId);
}

export async function getUnreadCount(accessToken: string, userId: string): Promise<number> {
  const client = getUserClient(accessToken);
  return repo.countUnread(client, userId);
}
