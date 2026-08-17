import { ClientMessageStatus } from '../api/messagingApi';

export type MessageStatus = ClientMessageStatus;

/**
 * Mirrors the backend's real MessageType enum exactly (DB CHECK constraint,
 * migration 20260812000400). IMAGE/DOCUMENT/INTEREST_DECLINED/PREMIUM_NOTICE
 * were REMOVED here in Stage 7 — none are accepted by the backend (the
 * composer already disables attachments), so these were never actually
 * sendable; kept previously as a frontend/backend mismatch, not real support.
 */
export type MessageType = 'TEXT' | 'VOICE' | 'SYSTEM_NOTICE' | 'INTEREST_ACCEPTED';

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

export interface VoiceMessage extends BaseMessage {
  type: 'VOICE';
  url: string;
  durationMs: number;
}

export interface SystemMessage extends BaseMessage {
  type: 'SYSTEM_NOTICE' | 'INTEREST_ACCEPTED';
  content: string;
}

export type ChatMessage = TextMessage | VoiceMessage | SystemMessage;

// Note: there is no `Conversation` display type here — `useConversations()`
// (src/features/chat/hooks/useChatQueries.ts) returns the backend's real
// `ConversationResponse` (src/features/chat/api/messagingApi.ts) directly;
// only individual *messages* go through the polymorphic ChatMessage mapper
// above (see utils/messageMapper.ts), since only ChatWindow/MessageBubble
// need type-specific rendering per message.
