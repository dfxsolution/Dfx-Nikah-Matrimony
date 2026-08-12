import { useQuery, useMutation } from '@tanstack/react-query';
import { notificationService } from '../api/notificationService';
import { useNotificationStore } from '../store/useNotificationStore';

export function useNotifications() {
  const setNotifications = useNotificationStore(state => state.setNotifications);

  return useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const data = await notificationService.getNotifications();
      // Sync with global store on successful fetch
      setNotifications(data);
      return data;
    },
    // Optional polling for real-time MVP fallback
    // refetchInterval: 30000, 
  });
}

export function useMarkNotificationRead() {
  const markAsReadLocal = useNotificationStore(state => state.markAsRead);

  return useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onMutate: (id) => {
      // Optimistic update of global badge count
      markAsReadLocal(id);
    }
  });
}
