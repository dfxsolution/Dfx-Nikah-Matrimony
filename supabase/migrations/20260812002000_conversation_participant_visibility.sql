-- MIGRATION 020: Conversation Participant Visibility (Checkpoint 4D)
--
-- REAL BUG found via live integration testing, not static review:
-- migration 20260812000400's policy "Users view own conversation
-- participation" restricts conversation_participants SELECT to
-- `user_id = auth.uid()` — i.e. a member can see ONLY THEIR OWN membership
-- row, never their counterpart's. Consequences observed in testing:
--   * the conversation list could not resolve who the other participant is,
--     so no partner name/avatar could ever be shown;
--   * sending a message failed outright with 404, because the send path
--     must resolve the counterpart to re-check messaging eligibility.
-- Checkpoint 3B never caught this because its messaging RLS tests only
-- asserted that non-participants are excluded — never that a legitimate
-- participant can see the other side of their own conversation.
--
-- FIX: a participant may read all participant rows OF CONVERSATIONS THEY
-- THEMSELVES BELONG TO. Implemented through a SECURITY DEFINER helper
-- because a policy ON conversation_participants that itself subqueries
-- conversation_participants would recurse infinitely — the exact failure
-- mode fixed for user_roles in Checkpoint 3B. The helper bypasses RLS for
-- its internal membership lookup only.
--
-- Scope is unchanged in every other respect: non-participants still see
-- nothing, membership is still writable only by the backend (no client
-- INSERT policy is added — conversation creation stays backend-mediated per
-- the Checkpoint 3B decision), and a participant still cannot UPDATE anyone
-- else's row (the existing self-only UPDATE policy is untouched, so no one
-- can clear another member's unread counter).
--
-- Depends on: 20260812000400_messaging.sql

CREATE OR REPLACE FUNCTION public.is_conversation_participant(check_conversation_id UUID, check_user_id UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
STABLE
LANGUAGE sql
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.conversation_participants
    WHERE conversation_id = check_conversation_id
    AND user_id = check_user_id
  );
$$;

REVOKE ALL ON FUNCTION public.is_conversation_participant(UUID, UUID) FROM public;
GRANT EXECUTE ON FUNCTION public.is_conversation_participant(UUID, UUID) TO authenticated, anon, service_role;

DROP POLICY IF EXISTS "Users view own conversation participation" ON public.conversation_participants;
CREATE POLICY "Participants view conversation membership"
  ON public.conversation_participants FOR SELECT
  USING (public.is_conversation_participant(conversation_participants.conversation_id, auth.uid()));
