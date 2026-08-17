import { getServiceRoleClient, getUserClient } from '../../config/supabase';
import { AppError, AuthorizationError, NotFoundError, ValidationError } from '../../errors/AppError';
import * as repo from '../../repositories/messaging.repository';
import { fetchPrimaryPhotos, fetchUsersByIds } from '../../repositories/matching.repository';
import * as notifications from '../notifications/notification.service';
import { validateMessageContent } from './messaging.moderation';
import { ConversationResponse, MessagePage, MessageResponse } from './messaging.types';
import { SendMessageInput } from './messaging.validation';

const VOICE_BUCKET = 'voice-messages';
const SIGNED_URL_EXPIRY_SECONDS = 3600;

function toMessageResponse(row: repo.MessageRow): MessageResponse {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    type: row.type as MessageResponse['type'],
    content: row.content,
    url: row.voice_url,
    durationMs: row.voice_duration_ms,
    createdAt: row.created_at,
    status: row.status as MessageResponse['status'],
  };
}

function encodeCursor(row: repo.MessageRow): string {
  return Buffer.from(`${row.created_at}|${row.id}`).toString('base64url');
}

function decodeCursor(cursor: string): { createdAt: string; id: string } {
  const decoded = Buffer.from(cursor, 'base64url').toString('utf8');
  const [createdAt, id] = decoded.split('|');
  if (!createdAt || !id) throw new ValidationError('Invalid cursor');
  return { createdAt, id };
}

/**
 * THE messaging eligibility rule, enforced server-side and derived entirely
 * from the database — never from a client-supplied canMessage/isMatched flag.
 *
 * Rule: an ACCEPTED interest must exist between the two users, in either
 * direction. This is the same single definition of "mutual match" that
 * Checkpoint 4C established (interests.status = 'ACCEPTED'); no second,
 * conflicting relationship rule is introduced, and the separate `matches`
 * candidate-scoring table is deliberately not consulted.
 *
 * It matches the existing frontend gating exactly: MessageComposer renders
 * a blocking notice unless relationship.status === 'ACCEPTED', and a
 * separate notice when BLOCKED.
 *
 * Subscription tier and verification status are NOT part of this rule —
 * neither the frontend composer nor the API inventory conditions messaging
 * on them, and inventing such a gate would be a product decision this
 * checkpoint has no mandate to make.
 */
async function assertMessagingEligible(
  client: ReturnType<typeof getUserClient>,
  callerId: string,
  targetUserId: string,
): Promise<void> {
  const { data, error } = await client
    .from('interests')
    .select('status')
    .or(
      `and(from_user_id.eq.${callerId},to_user_id.eq.${targetUserId}),and(from_user_id.eq.${targetUserId},to_user_id.eq.${callerId})`,
    )
    .maybeSingle();
  if (error) throw error;

  if (!data) {
    throw new AuthorizationError('You can only message someone after a mutual accepted interest');
  }
  if (data.status === 'BLOCKED') {
    throw new AuthorizationError('You cannot message this user');
  }
  if (data.status !== 'ACCEPTED') {
    throw new AuthorizationError('You can only message someone after a mutual accepted interest');
  }
}

export async function getOrCreateConversation(
  accessToken: string,
  callerId: string,
  targetUserId: string,
): Promise<{ conversationId: string; targetUserId: string }> {
  if (callerId === targetUserId) {
    throw new ValidationError('You cannot start a conversation with yourself');
  }

  const client = getUserClient(accessToken);
  await assertMessagingEligible(client, callerId, targetUserId);

  const pairKey = repo.buildPairKey(callerId, targetUserId);

  const existing = await repo.findConversationByPairKey(client, pairKey);
  if (existing) {
    return { conversationId: existing.id, targetUserId };
  }

  // Backend-mediated creation: conversation_participants has no client
  // INSERT policy by design, so the service-role client performs both
  // inserts. Eligibility was already verified above through the CALLER's
  // own RLS-scoped client, so elevating here cannot be used to bypass it.
  const service = getServiceRoleClient();

  const { data: created, error: createError } = await service
    .from('conversations')
    .insert({ pair_key: pairKey })
    .select('id')
    .single();

  if (createError) {
    // Concurrent get-or-create: the other request won the unique index on
    // pair_key. Re-read rather than failing — both callers should end up
    // with the same conversation.
    if ((createError as { code?: string }).code === '23505') {
      const raced = await repo.findConversationByPairKey(client, pairKey);
      if (raced) return { conversationId: raced.id, targetUserId };
    }
    throw new AppError('Failed to create conversation', 500, 'CONVERSATION_CREATE_FAILED');
  }

  const { error: participantError } = await service.from('conversation_participants').insert([
    { conversation_id: created.id, user_id: callerId },
    { conversation_id: created.id, user_id: targetUserId },
  ]);

  if (participantError) {
    // Roll back the orphaned conversation — a conversation with no
    // participants is unreachable and would violate the pair_key invariant
    // for any later retry.
    await service.from('conversations').delete().eq('id', created.id);
    throw new AppError('Failed to create conversation', 500, 'CONVERSATION_CREATE_FAILED');
  }

  return { conversationId: created.id, targetUserId };
}

export async function listConversations(
  accessToken: string,
  callerId: string,
  limit: number,
  offset: number,
): Promise<ConversationResponse[]> {
  const client = getUserClient(accessToken);

  const participantRows = await repo.listParticipantRowsForUser(client, callerId, limit, offset);
  if (participantRows.length === 0) return [];

  const conversationIds = participantRows.map((p) => p.conversation_id);
  const [conversations, counterparts] = await Promise.all([
    repo.getConversationsByIds(client, conversationIds),
    repo.getCounterparts(client, conversationIds, callerId),
  ]);

  const partnerIds = [...new Set([...counterparts.values()])];
  const lastMessageIds = conversations.map((c) => c.last_message_id).filter((id): id is string => Boolean(id));

  const [usersMap, photosMap, lastMessages] = await Promise.all([
    fetchUsersByIds(client, partnerIds),
    fetchPrimaryPhotos(client, partnerIds),
    repo.getMessagesByIds(client, lastMessageIds),
  ]);

  const participantByConversation = new Map(participantRows.map((p) => [p.conversation_id, p]));

  return conversations.map((conversation) => {
    const participant = participantByConversation.get(conversation.id);
    const partnerId = counterparts.get(conversation.id);
    const partnerUser = partnerId ? usersMap.get(partnerId) : undefined;
    const lastMessageRow = conversation.last_message_id ? lastMessages.get(conversation.last_message_id) : undefined;

    return {
      id: conversation.id,
      partners: partnerId
        ? [
            {
              id: partnerId,
              name: [partnerUser?.first_name, partnerUser?.last_name].filter(Boolean).join(' ').trim() || 'Member',
              avatar: photosMap.get(partnerId)?.[0] ?? null,
              isVerified: Boolean(partnerUser?.email_verified_at),
              isOnline: false, // no presence tracking exists — consistent with Matching module
              lastSeen: null,
            },
          ]
        : [],
      lastMessage: lastMessageRow ? toMessageResponse(lastMessageRow) : null,
      unreadCount: participant?.unread_count ?? 0,
      isPinned: participant?.is_pinned ?? false,
      isArchived: participant?.is_archived ?? false,
      updatedAt: conversation.updated_at,
    };
  });
}

async function assertParticipant(
  client: ReturnType<typeof getUserClient>,
  conversationId: string,
  callerId: string,
): Promise<void> {
  const member = await repo.isParticipant(client, conversationId, callerId);
  if (!member) {
    // Indistinguishable from "doesn't exist" — no existence leak, same
    // stance as the Profile and Interests modules.
    throw new NotFoundError('Conversation not found');
  }
}

export async function listMessages(
  accessToken: string,
  callerId: string,
  conversationId: string,
  limit: number,
  cursor?: string,
): Promise<MessagePage> {
  const client = getUserClient(accessToken);
  await assertParticipant(client, conversationId, callerId);

  const rows = await repo.listMessages(client, conversationId, limit + 1, cursor ? decodeCursor(cursor) : undefined);

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;

  return {
    data: page.map(toMessageResponse),
    nextCursor: hasMore && page.length > 0 ? encodeCursor(page[page.length - 1]!) : null,
  };
}

export async function sendMessage(
  accessToken: string,
  callerId: string,
  conversationId: string,
  input: SendMessageInput,
): Promise<MessageResponse> {
  const client = getUserClient(accessToken);
  await assertParticipant(client, conversationId, callerId);

  const counterparts = await repo.getCounterparts(client, [conversationId], callerId);
  const targetUserId = counterparts.get(conversationId);
  if (!targetUserId) {
    throw new NotFoundError('Conversation not found');
  }

  // Re-checked on every send, not just at conversation creation: an interest
  // can be blocked after a conversation already exists.
  await assertMessagingEligible(client, callerId, targetUserId);

  const fields: Record<string, unknown> = { type: input.type };

  if (input.type === 'TEXT') {
    const moderation = validateMessageContent(input.content ?? '');
    if (!moderation.isValid) {
      throw new ValidationError(moderation.reason ?? 'Message content is not permitted');
    }
    fields.content = input.content!.trim();
  } else {
    // VOICE: the client supplies a storage KEY, never an arbitrary URL. The
    // key must live under the sender's own folder, matching the
    // voice-messages bucket's storage RLS ("sender upload" checks
    // (storage.foldername(name))[1] = auth.uid()). This prevents a caller
    // from attaching someone else's private audio object to their message.
    const storageKey = input.url!;
    if (!storageKey.startsWith(`${callerId}/`)) {
      throw new AuthorizationError('Voice message key must belong to the sender');
    }
    fields.voice_url = storageKey;
    fields.voice_duration_ms = input.durationMs ?? null;
  }

  // sender_id comes exclusively from the verified JWT (callerId) — any
  // senderId in the request body is ignored entirely. The frontend
  // currently sends senderId:'me', which is simply discarded.
  const created = await repo.insertMessage(client, conversationId, callerId, fields);

  // Conversation denormalized fields + the recipient's unread counter are
  // maintained by the backend (service-role): a member has no UPDATE policy
  // on the OTHER participant's row, which is correct — you must not be able
  // to zero someone else's unread count.
  const service = getServiceRoleClient();
  await service
    .from('conversations')
    .update({
      last_message_id: created.id,
      last_message_at: created.created_at,
      last_message_preview: input.type === 'TEXT' ? (fields.content as string).slice(0, 140) : 'Voice message',
      updated_at: created.created_at,
    })
    .eq('id', conversationId);

  const { data: recipientRow } = await service
    .from('conversation_participants')
    .select('unread_count')
    .eq('conversation_id', conversationId)
    .eq('user_id', targetUserId)
    .single();

  await service
    .from('conversation_participants')
    .update({ unread_count: (recipientRow?.unread_count ?? 0) + 1 })
    .eq('conversation_id', conversationId)
    .eq('user_id', targetUserId);

  // Recipient derived from conversation membership, never from the request.
  await notifications.emitMessageReceived(targetUserId, callerId, conversationId);

  return toMessageResponse(created);
}

export async function markMessageRead(accessToken: string, callerId: string, messageId: string): Promise<void> {
  const client = getUserClient(accessToken);

  const message = await repo.findMessageById(client, messageId);
  if (!message) {
    throw new NotFoundError('Message not found');
  }
  await assertParticipant(client, message.conversation_id, callerId);

  if (message.sender_id === callerId) {
    throw new ValidationError('You cannot mark your own message as read');
  }

  await repo.updateMessageStatus(client, messageId, 'READ');
  await repo.resetUnread(client, message.conversation_id, callerId);
}

/**
 * MESSAGE.006 is titled "Delete/archive conversation". Implemented as
 * ARCHIVE (per-participant, reversible) rather than deletion: the schema
 * has a per-participant is_archived flag and no per-participant delete
 * concept, and hard-deleting would destroy the other participant's copy of
 * a shared conversation. Documented rather than inventing a delete
 * semantic the schema doesn't support.
 */
export async function archiveConversation(accessToken: string, callerId: string, conversationId: string): Promise<void> {
  const client = getUserClient(accessToken);
  await assertParticipant(client, conversationId, callerId);
  await repo.setArchived(client, conversationId, callerId, true);
}

/**
 * MESSAGE.007 — Block User. Implemented here (not deferred with the general
 * block/report backlog) because it is documented inside the Messaging API
 * inventory and the existing composer already renders a BLOCKED state that
 * nothing could previously produce. Uses the existing interests.status
 * 'BLOCKED' value — no new table or second relationship model.
 */
export async function blockUser(accessToken: string, callerId: string, targetUserId: string): Promise<void> {
  if (callerId === targetUserId) {
    throw new ValidationError('You cannot block yourself');
  }

  const client = getUserClient(accessToken);
  const { data, error } = await client
    .from('interests')
    .select('id, from_user_id, to_user_id')
    .or(
      `and(from_user_id.eq.${callerId},to_user_id.eq.${targetUserId}),and(from_user_id.eq.${targetUserId},to_user_id.eq.${callerId})`,
    )
    .maybeSingle();
  if (error) throw error;

  if (!data) {
    throw new NotFoundError('No relationship exists with this user');
  }

  // Service-role: the blocking party may be either the sender or the
  // recipient of the original interest, and the per-role RLS UPDATE
  // policies each only cover their own direction. Eligibility (that the
  // caller is genuinely party to this relationship) was just established
  // above through the caller's own RLS-scoped read.
  const service = getServiceRoleClient();
  const { error: updateError } = await service.from('interests').update({ status: 'BLOCKED' }).eq('id', data.id);
  if (updateError) {
    throw new AppError('Failed to block user', 500, 'BLOCK_FAILED');
  }
}

export async function createVoiceUploadUrl(
  accessToken: string,
  callerId: string,
  conversationId: string,
): Promise<{ storageKey: string; uploadUrl: string; token: string }> {
  const client = getUserClient(accessToken);
  await assertParticipant(client, conversationId, callerId);

  const storageKey = `${callerId}/${conversationId}/${crypto.randomUUID()}.webm`;
  const { data, error } = await client.storage.from(VOICE_BUCKET).createSignedUploadUrl(storageKey);
  if (error || !data) {
    throw new AppError('Failed to create upload URL', 500, 'VOICE_UPLOAD_URL_FAILED');
  }
  return { storageKey, uploadUrl: data.signedUrl, token: data.token };
}

export async function createVoicePlaybackUrl(accessToken: string, callerId: string, messageId: string): Promise<string> {
  const client = getUserClient(accessToken);

  const message = await repo.findMessageById(client, messageId);
  if (!message || message.type !== 'VOICE' || !message.voice_url) {
    throw new NotFoundError('Voice message not found');
  }
  await assertParticipant(client, message.conversation_id, callerId);

  const { data, error } = await client.storage.from(VOICE_BUCKET).createSignedUrl(message.voice_url, SIGNED_URL_EXPIRY_SECONDS);
  if (error || !data) {
    throw new AppError('Failed to create playback URL', 500, 'VOICE_PLAYBACK_URL_FAILED');
  }
  return data.signedUrl;
}
