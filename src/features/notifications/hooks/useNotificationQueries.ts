import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/providers/AuthProvider';
import { getAuthToken } from '@/lib/api/getAuthToken';
import { notificationApi, NotificationsQuery, NotificationResponse } from '../api/notificationApi';

function requireToken(): string {
  const token = getAuthToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}

/**
 * React Query cache is the source of truth for notification list/read state
 * (Stage 7) — replaces the old `useNotificationStore` Zustand store, which
 * only ever mirrored whatever page was last fetched. The unread badge is a
 * SEPARATE query (`useUnreadCount`) backed by the backend's dedicated
 * `GET /notifications/unread-count` (persisted-row-based), never derived by
 * counting `notifications.filter(!isRead)` on a paginated page — that was
 * the exact mismatch flagged in the Stage 7 audit.
 */
export function useNotifications(query: NotificationsQuery = {}) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['notifications', query],
    queryFn: () => notificationApi.getNotifications(requireToken(), query),
    enabled: isAuthenticated,
  });
}

export function useUnreadCount() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['notificationsUnreadCount'],
    queryFn: () => notificationApi.getUnreadCount(requireToken()),
    enabled: isAuthenticated,
    // Decision: 30s poll for the unread badge (Stage 7 polling-cadence approval).
    refetchInterval: 30_000,
  });
}

/** Patches every cached notifications list page (dropdown + full page use different params/query keys). */
function patchAllNotificationLists(
  queryClient: ReturnType<typeof useQueryClient>,
  updater: (n: NotificationResponse) => NotificationResponse,
  predicate: (n: NotificationResponse) => boolean,
) {
  queryClient.getQueryCache().findAll({ queryKey: ['notifications'] }).forEach((query) => {
    queryClient.setQueryData<NotificationResponse[]>(query.queryKey, (old) =>
      old?.map((n) => (predicate(n) ? updater(n) : n)),
    );
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationApi.markNotificationRead(requireToken(), id),
    onSuccess: (_result, id) => {
      patchAllNotificationLists(queryClient, (n) => ({ ...n, isRead: true }), (n) => n.id === id);
      queryClient.invalidateQueries({ queryKey: ['notificationsUnreadCount'] });
    },
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationApi.markAllRead(requireToken()),
    onSuccess: () => {
      patchAllNotificationLists(queryClient, (n) => ({ ...n, isRead: true }), () => true);
      queryClient.invalidateQueries({ queryKey: ['notificationsUnreadCount'] });
    },
  });
}
