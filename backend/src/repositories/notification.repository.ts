import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Reads/updates use the CALLER's own client so RLS ("Users view own
 * notifications" / "Users update own notifications", migration
 * 20260812000500) is what enforces ownership.
 *
 * INSERTS use the service-role client exclusively — `notifications` has no
 * INSERT policy and no INSERT grant for `authenticated`, so a member
 * structurally cannot create a notification for themselves or anyone else.
 * That is deliberate: notifications are backend-emitted business events.
 */

export interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  description: string | null;
  actor_id: string | null;
  deep_link: string | null;
  is_read: boolean;
  is_archived: boolean;
  priority: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
  read_at: string | null;
}

export interface InsertNotificationInput {
  userId: string;
  type: string;
  title: string;
  description: string;
  actorId?: string | null;
  deepLink?: string | null;
  priority?: string;
  metadata?: Record<string, unknown> | null;
}

export async function insertNotification(
  serviceClient: SupabaseClient,
  input: InsertNotificationInput,
): Promise<NotificationRow> {
  const { data, error } = await serviceClient
    .from('notifications')
    .insert({
      user_id: input.userId,
      type: input.type,
      title: input.title,
      description: input.description,
      actor_id: input.actorId ?? null,
      deep_link: input.deepLink ?? null,
      priority: input.priority ?? 'normal',
      metadata: input.metadata ?? null,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as NotificationRow;
}

export async function listNotifications(
  client: SupabaseClient,
  userId: string,
  limit: number,
  offset: number,
  unreadOnly: boolean,
): Promise<NotificationRow[]> {
  let builder = client
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .eq('is_archived', false)
    // Deterministic ordering: created_at is the primary sort (covered by
    // idx_notifications_user), id breaks ties when two notifications share a
    // timestamp — otherwise page boundaries could repeat or skip rows.
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .range(offset, offset + limit - 1);

  if (unreadOnly) {
    builder = builder.eq('is_read', false);
  }

  const { data, error } = await builder;
  if (error) throw error;
  return (data ?? []) as NotificationRow[];
}

export async function findById(client: SupabaseClient, id: string): Promise<NotificationRow | null> {
  const { data, error } = await client.from('notifications').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as NotificationRow | null;
}

export async function markRead(client: SupabaseClient, id: string): Promise<void> {
  const { error } = await client
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

/** Returns how many rows were actually flipped, for NOTIF.003's `count`. */
export async function markAllRead(client: SupabaseClient, userId: string): Promise<number> {
  const { data, error } = await client
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('is_read', false)
    .select('id');
  if (error) throw error;
  return (data ?? []).length;
}

/** Uses idx_notifications_is_read (partial index on is_read = FALSE). */
export async function countUnread(client: SupabaseClient, userId: string): Promise<number> {
  const { count, error } = await client
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false)
    .eq('is_archived', false);
  if (error) throw error;
  return count ?? 0;
}
