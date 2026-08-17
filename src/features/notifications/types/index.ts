import { NotificationType, NotificationPriority, NotificationActor, NotificationAction } from '../api/notificationApi';

/**
 * Was previously typed against `EventType` (src/features/events/types) —
 * that union is missing three real backend values
 * (VERIFICATION_APPROVED/REJECTED/RESUBMISSION_REQUIRED). Now mirrors the
 * real `NotificationResponse` exactly (Stage 7); `actor`/`deepLink` are
 * nullable, not optional, to match what the backend actually returns.
 */
export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string; // ISO string
  isRead: boolean;
  isArchived: boolean;
  priority: NotificationPriority;
  actor: NotificationActor | null;
  deepLink: string | null;
  actions: NotificationAction[];
}
