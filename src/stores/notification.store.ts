import { create } from 'zustand';

export type NotificationType =
  | 'INTEREST_RECEIVED'
  | 'INTEREST_ACCEPTED'
  | 'PROFILE_VIEWED'
  | 'MATCH_RECOMMENDATION'
  | 'PREMIUM_REMINDER'
  | 'SYSTEM_NOTIFICATION'
  | 'SECURITY_WARNING';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  senderName?: string;
  senderAvatar?: string;
  read: boolean;
  createdAt: string;
  actionUrl?: string;
}

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;

  markAllAsRead: () => void;
  markAsRead: (id: string) => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) => void;
  clearNotifications: () => void;
}

const initialNotifications: AppNotification[] = [
  {
    id: 'n1',
    type: 'INTEREST_RECEIVED',
    title: 'New Interest Received',
    message: 'Fatima Zahra sent you an interest request.',
    senderName: 'Fatima Zahra',
    senderAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
    read: false,
    createdAt: '10 mins ago',
    actionUrl: '/messages',
  },
  {
    id: 'n2',
    type: 'INTEREST_ACCEPTED',
    title: 'Interest Accepted!',
    message: 'Aisha Rahman accepted your interest request. Chat is now unlocked!',
    senderName: 'Aisha Rahman',
    senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    read: false,
    createdAt: '2 hours ago',
    actionUrl: '/messages',
  },
  {
    id: 'n3',
    type: 'PROFILE_VIEWED',
    title: 'Profile Visit',
    message: 'Zaid Ibrahim viewed your profile.',
    read: true,
    createdAt: 'Yesterday',
    actionUrl: '/matches',
  },
];

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: initialNotifications,
  unreadCount: initialNotifications.filter((n) => !n.read).length,

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),

  markAsRead: (id) =>
    set((state) => {
      const updated = state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.read).length,
      };
    }),

  addNotification: (data) =>
    set((state) => {
      const newNotif: AppNotification = {
        ...data,
        id: `notif_${Date.now()}`,
        read: false,
        createdAt: 'Just now',
      };
      const updated = [newNotif, ...state.notifications];
      return { notifications: updated, unreadCount: updated.filter((n) => !n.read).length };
    }),

  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));
