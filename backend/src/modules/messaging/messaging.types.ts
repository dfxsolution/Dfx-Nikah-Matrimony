/**
 * Exact enum from the DB CHECK constraint (migration 20260812000400).
 * The frontend's MessageType union additionally lists IMAGE, DOCUMENT,
 * INTEREST_DECLINED and PREMIUM_NOTICE — none are accepted here: the DB
 * rejects them, and the message composer explicitly disables attachments
 * ("Attachments & contact sharing disabled for safety"). Documented as a
 * frontend/backend contract mismatch rather than silently widening the schema.
 */
export type MessageType = 'TEXT' | 'VOICE' | 'SYSTEM_NOTICE' | 'INTEREST_ACCEPTED';

/** DB CHECK constraint values. The frontend also uses SENDING/FAILED, which
 * are client-only optimistic-UI states and never persisted. */
export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ';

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
  isOnline: boolean;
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
