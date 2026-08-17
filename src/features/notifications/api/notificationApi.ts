/**
 * Real backend-backed Notifications API client (Stage 7).
 *
 * Calls the frozen Express `/notifications/*` contract exactly as documented
 * in backend/src/modules/notifications/*. No endpoint invented. There is no
 * create endpoint by design — notifications are backend-emitted only.
 */

import { apiRequest } from '@/lib/api/httpClient';

/** Mirrors backend NotificationType (notification.types.ts) exactly. */
export type NotificationType =
  | 'INTEREST_RECEIVED'
  | 'INTEREST_ACCEPTED'
  | 'INTEREST_DECLINED'
  | 'NEW_MATCH'
  | 'MESSAGE_RECEIVED'
  | 'VERIFICATION_APPROVED'
  | 'VERIFICATION_REJECTED'
  | 'VERIFICATION_RESUBMISSION_REQUIRED'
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

/** Mirrors backend NotificationResponse exactly — no message body/content field exists here by design. */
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

export interface NotificationsQuery {
  limit?: number;
  offset?: number;
  unreadOnly?: boolean;
}

function toQueryString(query: NotificationsQuery): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const notificationApi = {
  getNotifications: (token: string, query: NotificationsQuery = {}) =>
    apiRequest<NotificationResponse[]>(`/notifications${toQueryString(query)}`, { method: 'GET', token }),

  getUnreadCount: (token: string) => apiRequest<{ count: number }>('/notifications/unread-count', { method: 'GET', token }),

  markAllRead: (token: string) =>
    apiRequest<{ success: boolean; count: number }>('/notifications/mark-all-read', { method: 'POST', token }),

  markNotificationRead: (token: string, id: string) =>
    apiRequest<{ success: boolean }>(`/notifications/${id}/read`, { method: 'PATCH', token }),
};
