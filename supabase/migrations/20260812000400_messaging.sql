-- MIGRATION 004: Messaging
-- Creates conversations and messages tables
-- Depends on: 001_users_and_auth.sql
--
-- ARCHITECTURE DECISION (Checkpoint 3 correction):
-- conversation_participants is the SINGLE SOURCE OF TRUTH for membership.
-- An earlier draft also carried a `participant_ids UUID[]` column on
-- `conversations` with a GIN index, intended to speed up the "is this user a
-- participant" RLS check without a join. That was removed after evaluation:
--   - Every conversation is exactly 2 participants (see the CHECK constraint
--     that used to enforce array_length = 2), so there is no large-array
--     membership-search problem for GIN to solve here — GIN pays off for
--     wide/variable-cardinality arrays, not a fixed pair.
--   - Keeping both representations created an unmanaged drift risk: nothing
--     kept the array in sync with conversation_participants rows on
--     INSERT/DELETE, and messages RLS already used the join table while
--     conversations RLS used the array — two sources of truth for the same
--     relationship.
--   - A single indexed lookup against conversation_participants
--     (conversation_id, user_id) — already covered by its UNIQUE constraint —
--     is equally fast and removes the sync problem entirely.
--   - conversation_participants also generalizes cleanly if group
--     conversations are ever introduced later; a fixed-width array does not.
-- Decision: conversation_participants only. See
-- docs/CHECKPOINT-3-MIGRATION-VALIDATION.md for the full comparison.

-- ============================================================================
-- CONVERSATIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  last_message_id UUID,
  last_message_at TIMESTAMP,
  last_message_preview TEXT,

  is_archived BOOLEAN DEFAULT FALSE,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_conversations_updated_at ON public.conversations(updated_at DESC);
CREATE INDEX idx_conversations_created_at ON public.conversations(created_at DESC);

-- ============================================================================
-- CONVERSATION_PARTICIPANTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.conversation_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_read_at TIMESTAMP,
  unread_count INT DEFAULT 0,
  is_pinned BOOLEAN DEFAULT FALSE,
  is_archived BOOLEAN DEFAULT FALSE,

  UNIQUE(conversation_id, user_id)
);

CREATE INDEX idx_conversation_participants_conversation ON public.conversation_participants(conversation_id);
CREATE INDEX idx_conversation_participants_user ON public.conversation_participants(user_id);
CREATE INDEX idx_conversation_participants_unread ON public.conversation_participants(user_id, unread_count) WHERE unread_count > 0;

-- ============================================================================
-- MESSAGES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

  type VARCHAR(50) NOT NULL DEFAULT 'TEXT'
    CHECK (type IN ('TEXT', 'VOICE', 'SYSTEM_NOTICE', 'INTEREST_ACCEPTED')),
  content TEXT,
  voice_url TEXT,
  voice_duration_ms INT,

  status VARCHAR(50) DEFAULT 'SENT' CHECK (status IN ('SENT', 'DELIVERED', 'READ')),
  read_by_user_ids UUID[] DEFAULT ARRAY[]::UUID[],

  -- Soft delete
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_messages_conversation ON public.messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_status ON public.messages(status);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX idx_messages_deleted ON public.messages(deleted_at) WHERE is_deleted = TRUE;

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- CONVERSATIONS: Participants can view
-- Uses conversation_participants as the sole source of truth (consistent
-- with the messages policy below) instead of a denormalized array.
CREATE POLICY "Participants view conversations"
  ON public.conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = conversations.id
      AND user_id = auth.uid()
    )
    OR public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- CONVERSATION_PARTICIPANTS: Participants view own
CREATE POLICY "Users view own conversation participation"
  ON public.conversation_participants FOR SELECT
  USING (user_id = auth.uid());

-- CONVERSATION_PARTICIPANTS: Participants update own
CREATE POLICY "Users update own conversation participation"
  ON public.conversation_participants FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- MESSAGES: Participants view
CREATE POLICY "Participants view messages"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
    OR public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- MESSAGES: Senders send messages
CREATE POLICY "Senders send messages"
  ON public.messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );

-- MESSAGES: Participants update (mark as read)
CREATE POLICY "Participants update message status"
  ON public.messages FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );

-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER conversations_updated_at_trigger
BEFORE UPDATE ON public.conversations
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER messages_updated_at_trigger
BEFORE UPDATE ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- GRANTS
-- ============================================================================

GRANT SELECT, INSERT, UPDATE ON public.conversations TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.conversation_participants TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.messages TO authenticated;
-- CHECKPOINT 3B FIX: the "voice-messages" storage.objects policy (migration
-- 011) subqueries these two tables. Postgres needs table-level privilege to
-- even plan that subquery for ANY role touching storage.objects — anon had
-- none, so anon's queries against storage.objects (any bucket) failed with a
-- hard permission error instead of a clean empty result. Granting SELECT to
-- anon here is safe: no RLS policy on these tables is visible to anon
-- (every policy compares to auth.uid(), which is NULL for anon), so direct
-- anon queries against messages/conversation_participants still return 0 rows.
GRANT SELECT ON public.messages TO anon;
GRANT SELECT ON public.conversation_participants TO anon;

GRANT ALL ON public.conversations TO service_role;
GRANT ALL ON public.conversation_participants TO service_role;
GRANT ALL ON public.messages TO service_role;
