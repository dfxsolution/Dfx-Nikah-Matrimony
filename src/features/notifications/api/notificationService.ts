import { AppNotification } from '../types';

const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    type: 'INTEREST_RECEIVED',
    title: 'New Match Interest',
    description: 'Aisha sent you an interest. View her profile to respond.',
    timestamp: new Date().toISOString(),
    isRead: false,
    isArchived: false,
    priority: 'high',
    actor: { id: 'u1', name: 'Aisha', avatar: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=100&auto=format&fit=crop' },
    deepLink: '/profile/u1',
    actions: [
      { label: 'View Profile', url: '/profile/u1', isPrimary: true },
    ]
  },
  {
    id: 'n2',
    type: 'SYSTEM_ANNOUNCEMENT',
    title: 'Premium Upgrade Successful',
    description: 'Welcome to DFX Nikah Premium. Explore your premium filters.',
    timestamp: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    isRead: true,
    isArchived: false,
    priority: 'normal',
    deepLink: '/premium'
  },
  {
    id: 'n3',
    type: 'MESSAGE_RECEIVED',
    title: 'New Message from Aisha',
    description: 'Assalamu Alaikum, I liked your profile description and values alignment.',
    timestamp: new Date(Date.now() - 86400000 * 3).toISOString(), // Earlier (3 days ago)
    isRead: true,
    isArchived: false,
    priority: 'normal',
    actor: { id: 'u1', name: 'Aisha', avatar: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=100&auto=format&fit=crop' },
    deepLink: '/messages'
  }
];

export const notificationService = {
  async getNotifications(): Promise<AppNotification[]> {
    return new Promise(resolve => setTimeout(() => resolve([...MOCK_NOTIFICATIONS]), 500));
  },
  
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async markAsRead(id: string): Promise<boolean> {
    return new Promise((resolve) => setTimeout(() => resolve(true), 100));
  },
  
  async markAllAsRead(): Promise<boolean> {
    return new Promise(resolve => setTimeout(() => resolve(true), 400));
  }
};
