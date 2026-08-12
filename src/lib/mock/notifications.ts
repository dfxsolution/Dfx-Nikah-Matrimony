export interface MockNotification {
  id: string;
  type: 'interest_received' | 'interest_accepted' | 'profile_viewed' | 'message_received' | 'system';
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  avatar?: string;
  actionUrl?: string;
}

export const mockNotifications: MockNotification[] = [
  {
    id: "notif_001",
    type: "interest_received",
    title: "New Interest Received",
    description: "Zayd Ibrahim has sent you an interest. Tap to view his profile.",
    timestamp: "10 mins ago",
    isRead: false,
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop",
    actionUrl: "/matches/m_001",
  },
  {
    id: "notif_002",
    type: "profile_viewed",
    title: "Profile Viewed",
    description: "Your profile was viewed by a Premium member in London.",
    timestamp: "2 hours ago",
    isRead: false,
    actionUrl: "/matches",
  },
  {
    id: "notif_003",
    type: "interest_accepted",
    title: "Interest Accepted!",
    description: "Omar Tariq has accepted your interest. You can now start chatting.",
    timestamp: "Yesterday",
    isRead: true,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
    actionUrl: "/chat/c_002",
  },
  {
    id: "notif_004",
    type: "system",
    title: "Premium Verification Complete",
    description: "Your ID verification has been approved. You now have a verified badge.",
    timestamp: "2 days ago",
    isRead: true,
  }
];
