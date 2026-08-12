import { EventType } from '@/features/events/types';

export interface NotificationAction {
  label: string;
  url: string;
  isPrimary?: boolean;
}

export interface AppNotification {
  id: string;
  type: EventType;
  title: string;
  description: string;
  timestamp: string; // ISO string
  isRead: boolean;
  isArchived: boolean;
  priority: 'low' | 'normal' | 'high';
  actor?: {
    id: string;
    name: string;
    avatar?: string;
  };
  deepLink?: string;
  actions?: NotificationAction[];
}
