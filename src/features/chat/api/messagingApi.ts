/**
 * Real backend-backed Messaging API client (Stage 7).
 *
 * Calls the frozen Express `/messages/*` contract exactly as documented in
 * backend/src/modules/messaging/*. No endpoint invented. `senderId` is
 * always derived server-side from the JWT — never sent in any request body
 * here, even though the backend would silently ignore it if we did.
 */

import { apiRequest } from '@/lib/api/httpClient';

/** Mirrors the DB CHECK constraint (migration 20260812000400) exactly.
 * IMAGE/DOCUMENT/INTEREST_DECLINED/PREMIUM_NOTICE are NOT accepted by the
 * backend — see docs/STAGE-7-MESSAGING-NOTIFICATIONS.md. */
export type MessageType = 'TEXT' | 'VOICE' | 'SYSTEM_NOTICE' | 'INTEREST_ACCEPTED';

/** DB CHECK constraint values. SENDING/FAILED are added client-side only,
 * for optimistic UI — never sent to or returned by the backend. */
export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ';
export type ClientMessageStatus = MessageStatus | 'SENDING' | 'FAILED';

export interface MessageResponse {
  id: string;
  conversationId: string;
  senderId: string;
  type: MessageType;
  content: string | null;
  url: string | null;
  durationMs: number | null;
  createdAt: string;
  status: MessageStatus;
}

export interface ConversationPartner {
  id: string;
  name: string;
  avatar: string | null;
  isVerified: boolean;
  /** Always false today — no presence tracking exists (consistent with the Matching module). */
  isOnline: boolean;
  /** Always null today — no presence tracking exists. */
  lastSeen: string | null;
}

export interface ConversationResponse {
  id: string;
  partners: ConversationPartner[];
  lastMessage: MessageResponse | null;
  unreadCount: number;
  isPinned: boolean;
  isArchived: boolean;
  updatedAt: string;
}

export interface MessagePage {
  data: MessageResponse[];
  nextCursor: string | null;
}

export interface ConversationsQuery {
  limit?: number;
  offset?: number;
  search?: string;
}

export interface SendMessageInput {
  type?: 'TEXT' | 'VOICE';
  content?: string;
  url?: string;
  durationMs?: number;
}

function toQueryString<T extends object>(query: T): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const messagingApi = {
  getConversations: (token: string, query: ConversationsQuery = {}) =>
    apiRequest<ConversationResponse[]>(`/messages/conversations${toQueryString(query)}`, { method: 'GET', token }),

  /** `profileId` — not `partnerUserId` — matches the real validation schema (getOrCreateSchema). */
  getOrCreateConversation: (token: string, profileId: string) =>
    apiRequest<{ conversationId: string; targetUserId: string }>('/messages/conversations/get-or-create', {
      method: 'POST',
      token,
      body: JSON.stringify({ profileId }),
    }),

  archiveConversation: (token: string, conversationId: string) =>
    apiRequest<{ success: boolean }>(`/messages/conversations/${conversationId}`, { method: 'DELETE', token }),

  getMessages: (token: string, conversationId: string, params: { limit?: number; cursor?: string } = {}) =>
    apiRequest<MessagePage>(`/messages/${conversationId}${toQueryString(params)}`, { method: 'GET', token }),

  sendMessage: (token: string, conversationId: string, input: SendMessageInput) =>
    apiRequest<MessageResponse>(`/messages/${conversationId}`, {
      method: 'POST',
      token,
      body: JSON.stringify(input),
    }),

  markMessageRead: (token: string, messageId: string) =>
    apiRequest<{ success: boolean }>(`/messages/${messageId}/read`, { method: 'PATCH', token }),

  createVoiceUploadUrl: (token: string, conversationId: string) =>
    apiRequest<{ storageKey: string; uploadUrl: string; token: string }>(`/messages/${conversationId}/voice-upload-url`, {
      method: 'POST',
      token,
    }),

  createVoicePlaybackUrl: (token: string, messageId: string) =>
    apiRequest<{ url: string }>(`/messages/${messageId}/voice-url`, { method: 'GET', token }),

  blockUser: (token: string, userId: string) =>
    apiRequest<{ success: boolean }>(`/messages/${userId}/block`, { method: 'POST', token }),
};
