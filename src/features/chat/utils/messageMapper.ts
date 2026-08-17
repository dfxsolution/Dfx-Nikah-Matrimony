import { MessageResponse } from '../api/messagingApi';
import { ChatMessage } from '../types';

/** Converts the backend's flat MessageResponse into the polymorphic ChatMessage union the UI renders. */
export function toChatMessage(msg: MessageResponse): ChatMessage {
  const base = {
    id: msg.id,
    conversationId: msg.conversationId,
    senderId: msg.senderId,
    createdAt: msg.createdAt,
    status: msg.status,
  };

  if (msg.type === 'VOICE') {
    return { ...base, type: 'VOICE', url: msg.url ?? '', durationMs: msg.durationMs ?? 0 };
  }
  if (msg.type === 'SYSTEM_NOTICE' || msg.type === 'INTEREST_ACCEPTED') {
    return { ...base, type: msg.type, content: msg.content ?? '' };
  }
  return { ...base, type: 'TEXT', content: msg.content ?? '' };
}
