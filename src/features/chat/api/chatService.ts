import { ChatMessage, Conversation } from '../types';

export interface ChatParticipantProfile {
  id: string;
  name: string;
  age: number;
  avatar: string;
  isVerified: boolean;
  isOnline: boolean;
  lastSeen?: string;
  location: string;
  profession: string;
  sect: string;
  practice: string;
  bio: string;
  mutualInterests: string[];
}

export interface ConversationWithProfile extends Conversation {
  partnerProfile: ChatParticipantProfile;
}

// Expanded Rich Mock Conversations & Profiles
const MOCK_PARTICIPANTS: Record<string, ChatParticipantProfile> = {
  'u-1': {
    id: 'u-1',
    name: 'Aisha',
    age: 26,
    avatar: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?q=80&w=300&auto=format&fit=crop',
    isVerified: true,
    isOnline: true,
    location: 'Dubai, UAE',
    profession: 'UX Designer',
    sect: 'Sunni',
    practice: 'Practicing',
    bio: 'Passionate about digital product design, Islamic architecture, and family gatherings.',
    mutualInterests: ['Design', 'Travel', 'Reading', 'Coffee']
  },
  'u-2': {
    id: 'u-2',
    name: 'Fatima',
    age: 28,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop',
    isVerified: true,
    isOnline: false,
    lastSeen: '2 hours ago',
    location: 'London, UK',
    profession: 'Software Engineer',
    sect: 'Sunni',
    practice: 'Very Practicing',
    bio: 'Software engineer by day, community volunteer by weekend. Looking for an intentional partner.',
    mutualInterests: ['Technology', 'Charity', 'Hiking', 'Tea']
  },
  'u-3': {
    id: 'u-3',
    name: 'Yasmin',
    age: 25,
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=300&auto=format&fit=crop',
    isVerified: true,
    isOnline: true,
    location: 'Toronto, Canada',
    profession: 'Architect',
    sect: 'Sunni',
    practice: 'Practicing',
    bio: 'Lover of modern design, Islamic history, and outdoor adventures.',
    mutualInterests: ['Architecture', 'Photography', 'Travel']
  }
};

let MOCK_CONVERSATIONS: ConversationWithProfile[] = [
  {
    id: 'conv-1',
    partnerProfile: MOCK_PARTICIPANTS['u-1']!,
    participants: [MOCK_PARTICIPANTS['u-1']!],
    lastMessage: {
      id: 'm-1', conversationId: 'conv-1', senderId: 'u-1', type: 'TEXT', content: 'Salam! Thank you for accepting my interest.', createdAt: new Date(Date.now() - 600000).toISOString(), status: 'READ'
    },
    unreadCount: 1,
    isPinned: true,
    isArchived: false,
    updatedAt: new Date(Date.now() - 600000).toISOString()
  },
  {
    id: 'conv-2',
    partnerProfile: MOCK_PARTICIPANTS['u-2']!,
    participants: [MOCK_PARTICIPANTS['u-2']!],
    lastMessage: {
      id: 'm-2', conversationId: 'conv-2', senderId: 'me', type: 'SYSTEM_NOTICE', content: 'You sent an interest request.', createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'DELIVERED'
    },
    unreadCount: 0,
    isPinned: false,
    isArchived: false,
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'conv-3',
    partnerProfile: MOCK_PARTICIPANTS['u-3']!,
    participants: [MOCK_PARTICIPANTS['u-3']!],
    lastMessage: {
      id: 'm-3', conversationId: 'conv-3', senderId: 'u-3', type: 'TEXT', content: 'Would love to discuss family values and life goals.', createdAt: new Date(Date.now() - 172800000).toISOString(), status: 'READ'
    },
    unreadCount: 0,
    isPinned: false,
    isArchived: false,
    updatedAt: new Date(Date.now() - 172800000).toISOString()
  }
];

const MOCK_MESSAGES_STORE: Record<string, ChatMessage[]> = {
  'conv-1': [
    { id: 'm-10', conversationId: 'conv-1', senderId: 'system', type: 'INTEREST_ACCEPTED', content: 'Interest Accepted', createdAt: new Date(Date.now() - 3600000).toISOString(), status: 'READ' },
    { id: 'm-11', conversationId: 'conv-1', senderId: 'u-1', type: 'TEXT', content: 'Salam! Thank you for accepting my interest.', createdAt: new Date(Date.now() - 3000000).toISOString(), status: 'READ' },
    { id: 'm-12', conversationId: 'conv-1', senderId: 'me', type: 'TEXT', content: 'Walaikum Assalam! How are you doing today?', createdAt: new Date(Date.now() - 2500000).toISOString(), status: 'READ' },
    { id: 'm-13', conversationId: 'conv-1', senderId: 'u-1', type: 'VOICE', url: '#', durationMs: 4500, createdAt: new Date(Date.now() - 1000000).toISOString(), status: 'READ' },
  ],
  'conv-2': [
    { id: 'm-20', conversationId: 'conv-2', senderId: 'me', type: 'SYSTEM_NOTICE', content: 'You sent an interest request.', createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'DELIVERED' }
  ],
  'conv-3': [
    { id: 'm-30', conversationId: 'conv-3', senderId: 'u-3', type: 'TEXT', content: 'Salam! I saw your profile and appreciated your commitment to Deen.', createdAt: new Date(Date.now() - 200000000).toISOString(), status: 'READ' },
    { id: 'm-31', conversationId: 'conv-3', senderId: 'me', type: 'TEXT', content: 'Walaikum Assalam! Thank you, Yasmin. Nice to connect with you.', createdAt: new Date(Date.now() - 190000000).toISOString(), status: 'READ' },
    { id: 'm-32', conversationId: 'conv-3', senderId: 'u-3', type: 'TEXT', content: 'Would love to discuss family values and life goals.', createdAt: new Date(Date.now() - 172800000).toISOString(), status: 'READ' }
  ]
};

import { mockMatches } from '@/lib/mock/matches';

export const chatService = {
  async getConversations(): Promise<ConversationWithProfile[]> {
    return new Promise(resolve => setTimeout(() => resolve([...MOCK_CONVERSATIONS]), 300));
  },

  async getMessages(conversationId: string): Promise<ChatMessage[]> {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(MOCK_MESSAGES_STORE[conversationId] || []);
      }, 300);
    });
  },

  async sendMessage(msg: Omit<ChatMessage, 'id' | 'createdAt' | 'status'>): Promise<ChatMessage> {
    return new Promise(resolve => {
      setTimeout(() => {
        const newMsg: ChatMessage = {
          ...msg,
          id: `msg-${Date.now()}`,
          createdAt: new Date().toISOString(),
          status: 'SENT'
        } as ChatMessage;

        if (!MOCK_MESSAGES_STORE[msg.conversationId]) {
          MOCK_MESSAGES_STORE[msg.conversationId] = [];
        }
        MOCK_MESSAGES_STORE[msg.conversationId]!.push(newMsg);

        // Update last message in mock conversation list
        const convIndex = MOCK_CONVERSATIONS.findIndex(c => c.id === msg.conversationId);
        if (convIndex !== -1) {
          MOCK_CONVERSATIONS[convIndex]!.lastMessage = newMsg;
          MOCK_CONVERSATIONS[convIndex]!.updatedAt = newMsg.createdAt;
        }

        resolve(newMsg);
      }, 300);
    });
  },

  async getParticipantProfile(userId: string): Promise<ChatParticipantProfile | null> {
    return new Promise(resolve => {
      setTimeout(() => {
        if (MOCK_PARTICIPANTS[userId]) {
          resolve(MOCK_PARTICIPANTS[userId]);
          return;
        }

        // Try mapping from mockMatches
        const match = mockMatches.find(m => m.id === userId || m.id.toLowerCase() === userId.toLowerCase())
          || (userId.includes('omar') || userId === 'match-8' || userId === 'top-1' ? mockMatches[2] : null)
          || (userId.includes('zayd') || userId === 'rec-1' || userId === 'match-0' ? mockMatches[0] : null)
          || (userId.includes('aisha') || userId === 'rec-2' || userId === 'match-7' ? mockMatches[1] : null)
          || mockMatches[0];

        if (match) {
          const profile: ChatParticipantProfile = {
            id: match.id,
            name: match.name,
            age: match.age,
            avatar: match.avatar || match.photos[0] || '',
            isVerified: match.isVerified,
            isOnline: match.isOnline || true,
            location: `${match.location.city}, ${match.location.country}`,
            profession: match.profession,
            sect: match.sect,
            practice: match.religiousPractice || 'Practicing',
            bio: match.about || 'Practicing Muslim dedicated to Deen, family values, and personal growth.',
            mutualInterests: ['Islamic Ethics', 'Family Values', 'Travel']
          };
          MOCK_PARTICIPANTS[userId] = profile;
          resolve(profile);
        } else {
          resolve(null);
        }
      }, 200);
    });
  },

  async getOrCreateConversationForProfile(profileId: string): Promise<{ conversationId: string; targetUserId: string }> {
    const participant = await this.getParticipantProfile(profileId);
    const userId = participant?.id || profileId;

    // Check if conversation already exists for this partner
    const existing = MOCK_CONVERSATIONS.find(c => c.partnerProfile.id === userId || c.id === `conv-${profileId}`);
    if (existing) {
      return { conversationId: existing.id, targetUserId: existing.partnerProfile.id };
    }

    // Create new conversation entry
    const convId = `conv-${profileId}`;
    const newParticipant: ChatParticipantProfile = participant || {
      id: profileId,
      name: 'Match User',
      age: 27,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop',
      isVerified: true,
      isOnline: true,
      location: 'Dubai, UAE',
      profession: 'Professional',
      sect: 'Sunni',
      practice: 'Practicing',
      bio: 'Looking for a pious partner.',
      mutualInterests: ['Faith', 'Family']
    };

    MOCK_PARTICIPANTS[userId] = newParticipant;

    const newConv: ConversationWithProfile = {
      id: convId,
      partnerProfile: newParticipant,
      participants: [newParticipant],
      lastMessage: {
        id: `m-init-${profileId}`,
        conversationId: convId,
        senderId: 'system',
        type: 'TEXT',
        content: `Start your conversation with ${newParticipant.name}.`,
        createdAt: new Date().toISOString(),
        status: 'READ'
      },
      unreadCount: 0,
      isPinned: false,
      isArchived: false,
      updatedAt: new Date().toISOString()
    };

    MOCK_CONVERSATIONS.unshift(newConv);
    MOCK_MESSAGES_STORE[convId] = [
      {
        id: `msg-welcome-${profileId}`,
        conversationId: convId,
        senderId: 'system',
        type: 'TEXT',
        content: `Start your conversation with ${newParticipant.name}. Respectful communication is highly valued.`,
        createdAt: new Date().toISOString(),
        status: 'READ'
      }
    ];

    return { conversationId: convId, targetUserId: userId };
  },

  async deleteConversation(conversationId: string): Promise<boolean> {
    return new Promise(resolve => {
      setTimeout(() => {
        MOCK_CONVERSATIONS = MOCK_CONVERSATIONS.filter(c => c.id !== conversationId);
        delete MOCK_MESSAGES_STORE[conversationId];
        resolve(true);
      }, 300);
    });
  }
};
