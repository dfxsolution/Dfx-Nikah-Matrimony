/**
 * Notification types actually implemented in Checkpoint 4E. Every value here
 * exists in the frontend's EventType union
 * (src/features/events/types/index.ts) — none invented.
 *
 * Deliberately NOT implemented, with reasons:
 *   PROFILE_VIEWED      — no profile-view tracking exists anywhere.
 *   SYSTEM_ANNOUNCEMENT — admin-generated; belongs to the Admin checkpoint (audited in 4H, not built — no documented endpoint/UI requires it).
 *   (shortlist/withdraw)— no type exists in the frontend enum, and notifying
 *                          "you were shortlisted" would leak one user's
 *                          private curation of another.
 *
 * The DB column is VARCHAR(100) with no CHECK constraint, so adding the
 * remaining types later needs no migration.
 */
export type NotificationType =
  | 'INTEREST_RECEIVED'
  | 'INTEREST_ACCEPTED'
  | 'INTEREST_DECLINED'
  | 'NEW_MATCH'
  | 'MESSAGE_RECEIVED'
  // CHECKPOINT 4F ADDITIONS — not in the frontend's original EventType enum
  // (src/features/events/types/index.ts), added because Checkpoint 4F's
  // own instructions explicitly list these as event sources to wire. The
  // `notifications.type` DB column has no CHECK constraint, so this is a
  // safe, additive extension, not a schema change. Flagged as a frontend
  // compatibility finding in the checkpoint report.
  | 'VERIFICATION_APPROVED'
  | 'VERIFICATION_REJECTED'
  | 'VERIFICATION_RESUBMISSION_REQUIRED'
  // CHECKPOINT 4I ADDITION — 'PAYMENT_SUCCESS' was ALREADY present in the
  // frontend's original EventType enum (deliberately deferred in 4E's own
  // comment: "belongs to the Payments checkpoint"). Not a new addition
  // beyond the frontend enum — this is that deferred type, now wired.
  | 'PAYMENT_SUCCESS';

export type NotificationPriority = 'high' | 'normal' | 'low';

export interface NotificationActor {
  id: string;
  name: string;
  avatar: string | null;
}

export interface NotificationAction {
  label: string;
  url: string;
  isPrimary: boolean;
}

/** Matches the documented NOTIF.001 response shape. */
export interface NotificationResponse {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  isArchived: boolean;
  priority: NotificationPriority;
  actor: NotificationActor | null;
  deepLink: string | null;
  actions: NotificationAction[];
}
