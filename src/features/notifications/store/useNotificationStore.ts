import { create } from 'zustand';
import { AppNotification } from '../types';

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  
  // Actions
  setNotifications: (notifications: AppNotification[]) => void;
  addNotification: (notification: AppNotification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,

  setNotifications: (notifications) => {
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length
    });
  },

  addNotification: (notification) => {
    const newNotifications = [notification, ...get().notifications];
    set({
      notifications: newNotifications,
      unreadCount: newNotifications.filter((n) => !n.isRead).length
    });
  },

  markAsRead: (id) => {
    const newNotifications = get().notifications.map(n => 
      n.id === id ? { ...n, isRead: true } : n
    );
    set({
      notifications: newNotifications,
      unreadCount: newNotifications.filter((n) => !n.isRead).length
    });
  },

  markAllAsRead: () => {
    set({
      notifications: get().notifications.map(n => ({ ...n, isRead: true })),
      unreadCount: 0
    });
  }
}));
