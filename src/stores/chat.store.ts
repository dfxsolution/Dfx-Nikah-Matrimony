import { create } from 'zustand';
import { InterestLifecycleStatus } from '@/lib/permissions/permissionEngine';

export interface ChatParticipant {
  id: string;
  name: string;
  age: number;
  location: string;
  avatar: string;
  online: boolean;
  lastSeen?: string;
  verified?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  conversationId: string;
  text: string;
  status: 'SENT' | 'DELIVERED' | 'READ';
  createdAt: string;
  updatedAt?: string;
  moderationStatus?: 'APPROVED' | 'FLAGGED' | 'BLOCKED';
  deleted?: boolean;
  edited?: boolean;
  blockedReason?: string;
}

export interface ChatConversation {
  id: string;
  participant: ChatParticipant;
  interestStatus: InterestLifecycleStatus;
  lastMessage?: ChatMessage;
  lastActivity: string;
  unreadCount: number;
  archived?: boolean;
  blocked?: boolean;
  premiumConversation?: boolean;
  createdAt: string;
}

interface ChatState {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  messagesMap: Record<string, ChatMessage[]>;
  typingUserIds: Record<string, boolean>;

  setActiveConversation: (id: string | null) => void;
  sendMessage: (conversationId: string, text: string) => ChatMessage | null;
  deleteConversation: (conversationId: string) => void;
  blockConversation: (conversationId: string) => void;
  markAsRead: (conversationId: string) => void;
  setTyping: (conversationId: string, isTyping: boolean) => void;
}

const mockConversations: ChatConversation[] = [
  {
    id: 'conv_1',
    participant: {
      id: '3',
      name: 'Aisha Rahman',
      age: 26,
      location: 'London, UK',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
      online: true,
      lastSeen: 'Active now',
      verified: true,
    },
    interestStatus: 'ACCEPTED',
    lastMessage: {
      id: 'm1',
      senderId: '3',
      receiverId: 'user_me',
      conversationId: 'conv_1',
      text: 'Assalamu Alaikum! Thank you for connecting. How are you doing today?',
      status: 'READ',
      createdAt: '10:42 AM',
      moderationStatus: 'APPROVED',
    },
    lastActivity: '10:42 AM',
    unreadCount: 1,
    createdAt: '2026-08-01',
  },
  {
    id: 'conv_2',
    participant: {
      id: '4',
      name: 'Fatima Zahra',
      age: 24,
      location: 'Dubai, UAE',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
      online: false,
      lastSeen: '2 hours ago',
      verified: true,
    },
    interestStatus: 'PENDING_RECEIVED',
    lastMessage: {
      id: 'm2',
      senderId: '4',
      receiverId: 'user_me',
      conversationId: 'conv_2',
      text: 'You received an interest request from Fatima Zahra.',
      status: 'DELIVERED',
      createdAt: 'Yesterday',
      moderationStatus: 'APPROVED',
    },
    lastActivity: 'Yesterday',
    unreadCount: 0,
    createdAt: '2026-08-05',
  },
];

const mockInitialMessages: Record<string, ChatMessage[]> = {
  conv_1: [
    {
      id: 'm1',
      senderId: '3',
      receiverId: 'user_me',
      conversationId: 'conv_1',
      text: 'Assalamu Alaikum! Thank you for connecting. How are you doing today?',
      status: 'READ',
      createdAt: '10:42 AM',
      moderationStatus: 'APPROVED',
    },
  ],
};

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: mockConversations,
  activeConversationId: 'conv_1',
  messagesMap: mockInitialMessages,
  typingUserIds: {},

  setActiveConversation: (id) => {
    set({ activeConversationId: id });
    if (id) get().markAsRead(id);
  },

  sendMessage: (conversationId, text) => {
    const conv = get().conversations.find((c) => c.id === conversationId);
    if (!conv) return null;

    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: 'user_me',
      receiverId: conv.participant.id,
      conversationId,
      text,
      status: 'SENT',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      moderationStatus: 'APPROVED',
    };

    set((state) => {
      const currentMsgs = state.messagesMap[conversationId] || [];
      const updatedMap = { ...state.messagesMap, [conversationId]: [...currentMsgs, newMessage] };
      const updatedConvs = state.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, lastMessage: newMessage, lastActivity: 'Just now', unreadCount: 0 }
          : c
      );
      return { messagesMap: updatedMap, conversations: updatedConvs };
    });

    return newMessage;
  },

  deleteConversation: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.filter((c) => c.id !== conversationId),
      activeConversationId: state.activeConversationId === conversationId ? null : state.activeConversationId,
    })),

  blockConversation: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, blocked: true, interestStatus: 'BLOCKED' } : c
      ),
    })),

  markAsRead: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      ),
    })),

  setTyping: (conversationId, isTyping) =>
    set((state) => ({
      typingUserIds: { ...state.typingUserIds, [conversationId]: isTyping },
    })),
}));
