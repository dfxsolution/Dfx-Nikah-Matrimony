export interface MockMessage {
  id: string;
  senderId: string; // "me" or other userId
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface MockConversation {
  id: string;
  participantId: string; // The person you're talking to
  participantName: string;
  participantAvatar: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: MockMessage[];
}

export const mockConversations: MockConversation[] = [
  {
    id: "conv_001",
    participantId: "m_001",
    participantName: "Zayd Ibrahim",
    participantAvatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop",
    lastMessage: "Looking forward to speaking with you!",
    lastMessageTime: "10:30 AM",
    unreadCount: 1,
    messages: [
      {
        id: "msg_1",
        senderId: "m_001",
        text: "Assalamu alaikum! How are you doing today?",
        timestamp: "Yesterday, 8:00 PM",
        isRead: true,
      },
      {
        id: "msg_2",
        senderId: "me",
        text: "Walaikum assalam! I'm doing well, alhamdulillah. Just finished work. How about you?",
        timestamp: "Yesterday, 8:15 PM",
        isRead: true,
      },
      {
        id: "msg_3",
        senderId: "m_001",
        text: "Same here. I saw your profile and really appreciated what you wrote about family values.",
        timestamp: "Yesterday, 8:30 PM",
        isRead: true,
      },
      {
        id: "msg_4",
        senderId: "me",
        text: "Thank you! Family is definitely a huge priority for me. What do you do for fun outside of software engineering?",
        timestamp: "Yesterday, 9:00 PM",
        isRead: true,
      },
      {
        id: "msg_5",
        senderId: "m_001",
        text: "I love hiking and reading history. Looking forward to speaking with you!",
        timestamp: "10:30 AM",
        isRead: false,
      },
    ]
  },
  {
    id: "conv_002",
    participantId: "m_003",
    participantName: "Tariq Hasan",
    participantAvatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=150&auto=format&fit=crop",
    lastMessage: "Yes, Insha'Allah we can discuss that later.",
    lastMessageTime: "Yesterday",
    unreadCount: 0,
    messages: [
      {
        id: "msg_1",
        senderId: "m_003",
        text: "Salaam! I noticed we both studied in London.",
        timestamp: "Tuesday, 2:00 PM",
        isRead: true,
      },
      {
        id: "msg_2",
        senderId: "me",
        text: "Walaikum assalam! Yes, I was there for my Master's.",
        timestamp: "Tuesday, 3:15 PM",
        isRead: true,
      },
      {
        id: "msg_3",
        senderId: "m_003",
        text: "Nice, I was at UCL. Yes, Insha'Allah we can discuss that later.",
        timestamp: "Yesterday",
        isRead: true,
      }
    ]
  }
];
