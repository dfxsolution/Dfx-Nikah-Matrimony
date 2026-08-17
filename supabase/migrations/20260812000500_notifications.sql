-- MIGRATION 005: Notifications
-- Creates notifications table for in-app notifications
-- Depends on: 001_users_and_auth.sql

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,

  type VARCHAR(100) NOT NULL,  -- INTEREST_RECEIVED, MESSAGE_RECEIVED, etc.
  title VARCHAR(255) NOT NULL,
  description TEXT,

  actor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  deep_link VARCHAR(500),

  is_read BOOLEAN DEFAULT FALSE,
  is_archived BOOLEAN DEFAULT FALSE,
  priority VARCHAR(50) NOT NULL DEFAULT 'normal' CHECK (priority IN ('high', 'normal', 'low')),

  metadata JSONB,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP
);

CREATE INDEX idx_notifications_user ON public.notifications(user_id, created_at DESC);
CREATE INDEX idx_notifications_is_read ON public.notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_type ON public.notifications(type);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- NOTIFICATIONS: Users view own
CREATE POLICY "Users view own notifications"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid());

-- NOTIFICATIONS: Users update own (mark as read)
CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- NOTIFICATIONS: Admins view all
CREATE POLICY "Admins view all notifications"
  ON public.notifications FOR SELECT
  USING (
    public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

-- ============================================================================
-- GRANTS
-- ============================================================================

GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
