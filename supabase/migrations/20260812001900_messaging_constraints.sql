-- MIGRATION 019: Messaging Constraints & Privacy (Checkpoint 4D)
--
-- Three changes, each justified by an actual requirement or query pattern:
--
-- 1. conversations.pair_key — a DB-enforced invariant that at most ONE
--    conversation can exist between any two users. Without it, two
--    concurrent get-or-create requests both see "no conversation exists"
--    and both insert, producing duplicate conversations that silently split
--    a couple's message history. Application-level checking cannot close
--    that window; a UNIQUE constraint can. Format: least(uuid)::text || ':'
--    || greatest(uuid)::text, so it is order-independent (A,B and B,A
--    produce the same key). Backfilled for existing rows via the
--    conversation_participants join (the single source of truth), then made
--    NOT NULL. Preserves the two-person conversation model — a pair key is
--    meaningless for group chat, which the product does not support.
--
-- 2. Composite index on messages(conversation_id, created_at DESC, id DESC)
--    — the exact ORDER BY used by cursor pagination. The existing index
--    (conversation_id, created_at DESC) cannot serve the `id` tiebreaker
--    needed for deterministic ordering when two messages share a timestamp,
--    so the planner would sort. Justified by the real query, not speculative.
--
-- 3. Removes blanket ADMIN/SUPER_ADMIN read access to conversations and
--    messages. Migration 20260812000400 granted admins unrestricted read of
--    every private conversation in the platform. There is NO documented
--    message-moderation requirement anywhere in docs/API-REQUIREMENTS.md —
--    the admin API section contains no message/conversation moderation
--    endpoint. Private matrimonial conversations are highly sensitive, and
--    unrestricted staff access with no documented product need is exactly
--    the exposure Checkpoint 4D's security section calls out. Admin access
--    can be reintroduced deliberately, scoped, and audited if/when a real
--    moderation requirement is specified.
--
-- Depends on: 20260812000400_messaging.sql

-- ---------------------------------------------------------------------------
-- 1. One-conversation-per-pair invariant
-- ---------------------------------------------------------------------------
ALTER TABLE public.conversations ADD COLUMN IF NOT EXISTS pair_key TEXT;

UPDATE public.conversations c
SET pair_key = sub.pair_key
FROM (
  SELECT conversation_id,
         LEAST(MIN(user_id::text), MAX(user_id::text)) || ':' ||
         GREATEST(MIN(user_id::text), MAX(user_id::text)) AS pair_key
  FROM public.conversation_participants
  GROUP BY conversation_id
  HAVING COUNT(*) = 2
) sub
WHERE c.id = sub.conversation_id AND c.pair_key IS NULL;

-- Any conversation without exactly two participants cannot have a pair key;
-- none should exist (the product is strictly two-person), but delete such
-- orphans rather than leaving the constraint unenforceable.
DELETE FROM public.conversations WHERE pair_key IS NULL;

ALTER TABLE public.conversations ALTER COLUMN pair_key SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_conversations_pair_key
  ON public.conversations(pair_key);

-- ---------------------------------------------------------------------------
-- 2. Deterministic cursor-pagination index
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_messages_conversation_cursor
  ON public.messages(conversation_id, created_at DESC, id DESC);

-- ---------------------------------------------------------------------------
-- 3. Revoke undocumented blanket admin access to private conversations
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Participants view conversations" ON public.conversations;
CREATE POLICY "Participants view conversations"
  ON public.conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = conversations.id
      AND user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Participants view messages" ON public.messages;
CREATE POLICY "Participants view messages"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );
