import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Reads use the CALLER's own client so RLS decides row visibility.
 * Conversation/participant CREATION is the documented exception: it uses the
 * service-role client (see messaging.service.ts) because
 * conversation_participants deliberately has no client INSERT policy —
 * membership must be backend-mediated (Checkpoint 3B decision, reaffirmed 4D).
 */

export interface ConversationRow {
  id: string;
  pair_key: string;
  last_message_id: string | null;
  last_message_at: string | null;
  last_message_preview: string | null;
  updated_at: string;
}

export interface ParticipantRow {
  id: string;
  conversation_id: string;
  user_id: string;
  unread_count: number;
  is_pinned: boolean;
  is_archived: boolean;
  last_read_at: string | null;
}

export interface MessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  type: string;
  content: string | null;
  voice_url: string | null;
  voice_duration_ms: number | null;
  status: string;
  created_at: string;
  is_deleted: boolean;
}

export function buildPairKey(userA: string, userB: string): string {
  return [userA, userB].sort().join(':');
}

export async function findConversationByPairKey(client: SupabaseClient, pairKey: string): Promise<ConversationRow | null> {
  const { data, error } = await client.from('conversations').select('*').eq('pair_key', pairKey).maybeSingle();
  if (error) throw error;
  return data as ConversationRow | null;
}

export async function isParticipant(client: SupabaseClient, conversationId: string, userId: string): Promise<boolean> {
  const { data, error } = await client
    .from('conversation_participants')
    .select('id')
    .eq('conversation_id', conversationId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function listParticipantRowsForUser(
  client: SupabaseClient,
  userId: string,
  limit: number,
  offset: number,
): Promise<ParticipantRow[]> {
  const { data, error } = await client
    .from('conversation_participants')
    .select('*')
    .eq('user_id', userId)
    .eq('is_archived', false)
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return (data ?? []) as ParticipantRow[];
}

export async function getConversationsByIds(client: SupabaseClient, ids: string[]): Promise<ConversationRow[]> {
  if (ids.length === 0) return [];
  const { data, error } = await client.from('conversations').select('*').in('id', ids).order('updated_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ConversationRow[];
}

/** One batched query for every counterpart across all the caller's conversations — never N+1. */
export async function getCounterparts(
  client: SupabaseClient,
  conversationIds: string[],
  callerId: string,
): Promise<Map<string, string>> {
  if (conversationIds.length === 0) return new Map();
  const { data, error } = await client
    .from('conversation_participants')
    .select('conversation_id, user_id')
    .in('conversation_id', conversationIds)
    .neq('user_id', callerId);
  if (error) throw error;
  const map = new Map<string, string>();
  for (const row of data ?? []) map.set(row.conversation_id, row.user_id);
  return map;
}

export async function getMessagesByIds(client: SupabaseClient, ids: string[]): Promise<Map<string, MessageRow>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await client.from('messages').select('*').in('id', ids);
  if (error) throw error;
  const map = new Map<string, MessageRow>();
  for (const row of data ?? []) map.set(row.id, row as MessageRow);
  return map;
}

/**
 * Cursor pagination, newest-first. Cursor encodes the last seen
 * (created_at, id) pair so ordering stays deterministic even when several
 * messages share a timestamp — matches idx_messages_conversation_cursor.
 */
export async function listMessages(
  client: SupabaseClient,
  conversationId: string,
  limit: number,
  cursor?: { createdAt: string; id: string },
): Promise<MessageRow[]> {
  let builder = client
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit);

  if (cursor) {
    builder = builder.or(`created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`);
  }

  const { data, error } = await builder;
  if (error) throw error;
  return (data ?? []) as MessageRow[];
}

export async function findMessageById(client: SupabaseClient, id: string): Promise<MessageRow | null> {
  const { data, error } = await client.from('messages').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as MessageRow | null;
}

export async function insertMessage(
  client: SupabaseClient,
  conversationId: string,
  senderId: string,
  fields: Record<string, unknown>,
): Promise<MessageRow> {
  const { data, error } = await client
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: senderId, status: 'SENT', ...fields })
    .select('*')
    .single();
  if (error) throw error;
  return data as MessageRow;
}

export async function updateMessageStatus(client: SupabaseClient, id: string, status: string): Promise<void> {
  const { error } = await client.from('messages').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function setArchived(client: SupabaseClient, conversationId: string, userId: string, archived: boolean): Promise<void> {
  const { error } = await client
    .from('conversation_participants')
    .update({ is_archived: archived })
    .eq('conversation_id', conversationId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function resetUnread(client: SupabaseClient, conversationId: string, userId: string): Promise<void> {
  const { error } = await client
    .from('conversation_participants')
    .update({ unread_count: 0, last_read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId)
    .eq('user_id', userId);
  if (error) throw error;
}
