export type MessageStatus = 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';

export type MessageType = 
  | 'TEXT'
  | 'IMAGE'
  | 'VOICE'
  | 'DOCUMENT'
  | 'SYSTEM_NOTICE'
  | 'INTEREST_ACCEPTED'
  | 'INTEREST_DECLINED'
  | 'PREMIUM_NOTICE';

export interface BaseMessage {
  id: string;
  conversationId: string;
  senderId: string;
  createdAt: string;
  type: MessageType;
  status: MessageStatus;
}

export interface TextMessage extends BaseMessage {
  type: 'TEXT';
  content: string;
}

export interface ImageMessage extends BaseMessage {
  type: 'IMAGE';
  url: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface VoiceMessage extends BaseMessage {
  type: 'VOICE';
  url: string;
  durationMs: number;
}

export interface SystemMessage extends BaseMessage {
  type: 'SYSTEM_NOTICE' | 'INTEREST_ACCEPTED' | 'INTEREST_DECLINED' | 'PREMIUM_NOTICE';
  content: string;
  actionLink?: string;
  actionText?: string;
}

export type ChatMessage = TextMessage | ImageMessage | VoiceMessage | SystemMessage;

export interface Conversation {
  id: string;
  participants: {
    id: string;
    name: string;
    avatar: string;
    isVerified: boolean;
    isOnline: boolean;
    lastSeen?: string;
  }[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  isPinned: boolean;
  isArchived: boolean;
  updatedAt: string;
}
