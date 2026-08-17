-- MIGRATION 011: Storage Buckets and Policies
-- Fixes Checkpoint 3 gap: buckets/policies existed only in documentation,
-- not as executable SQL.
-- Depends on: 20260812000100_users_and_auth.sql, 20260812000800_admin_and_audit.sql
--
-- ALL FOUR BUCKETS ARE PRIVATE (public = false). Nothing is made public
-- automatically. Broader "members can view another member's approved
-- photos" behavior (per profile_photos.photo_visibility) is intentionally
-- NOT implemented as an open storage.objects SELECT policy — replicating the
-- profile-approval/visibility business logic in a storage RLS policy would
-- be fragile and easy to get wrong. Instead, that case is served by the
-- backend (service-role) generating short-lived SIGNED URLs after checking
-- photo_visibility/is_profile_approved via the API layer. Direct client
-- access to storage.objects is restricted to owner + admin only, below.

-- ============================================================================
-- BUCKET DEFINITIONS
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('profile-photos', 'profile-photos', false, 5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('verification-documents', 'verification-documents', false, 10485760,
    ARRAY['image/jpeg', 'image/png', 'application/pdf']),
  ('voice-messages', 'voice-messages', false, 5242880,
    ARRAY['audio/mpeg', 'audio/mp4', 'audio/webm', 'audio/ogg']),
  ('admin-uploads', 'admin-uploads', false, 10485760, NULL)
ON CONFLICT (id) DO NOTHING;

-- Path convention for all buckets: {bucket}/{user_id}/{filename}
-- Ownership is validated via (storage.foldername(name))[1] = auth.uid()::text

-- ============================================================================
-- PROFILE-PHOTOS
-- Private. Upload/read/delete: owner. Read: admin. Broader member visibility
-- is served via backend-issued signed URLs (service_role), not RLS.
-- ============================================================================

CREATE POLICY "profile-photos: owner upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'profile-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "profile-photos: owner read"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'profile-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "profile-photos: owner delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'profile-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "profile-photos: admin read"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'profile-photos'
    AND public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

CREATE POLICY "profile-photos: service role manages all"
  ON storage.objects FOR ALL
  USING (bucket_id = 'profile-photos' AND current_setting('role') = 'service_role');

-- ============================================================================
-- VERIFICATION-DOCUMENTS
-- Private, NEVER public. Owner upload/read only. Admin (verification-capable
-- scope) read only. No client-side delete — documents are retained for audit;
-- only service_role (backend) may remove/replace on resubmission.
-- ============================================================================

CREATE POLICY "verification-documents: owner upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'verification-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "verification-documents: owner read"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'verification-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "verification-documents: admin read"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'verification-documents'
    AND public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

CREATE POLICY "verification-documents: service role manages all"
  ON storage.objects FOR ALL
  USING (bucket_id = 'verification-documents' AND current_setting('role') = 'service_role');

-- Deliberately no client-facing DELETE/UPDATE policy on this bucket:
-- identity documents are never edited or removed by the end user directly.

-- ============================================================================
-- VOICE-MESSAGES
-- Private. Upload: sender (participant) only. Read: conversation
-- participants only (mirrors the messages table RLS). Delete: sender only.
-- ============================================================================

CREATE POLICY "voice-messages: sender upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'voice-messages'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "voice-messages: participant read"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'voice-messages'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (
        SELECT 1 FROM public.messages m
        JOIN public.conversation_participants cp ON cp.conversation_id = m.conversation_id
        WHERE m.voice_url LIKE '%' || name
        AND cp.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "voice-messages: sender delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'voice-messages'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "voice-messages: service role manages all"
  ON storage.objects FOR ALL
  USING (bucket_id = 'voice-messages' AND current_setting('role') = 'service_role');

-- ============================================================================
-- ADMIN-UPLOADS
-- Private. Admin scope only (CMS assets, exports). Service role full access.
-- ============================================================================

CREATE POLICY "admin-uploads: admin read/write"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'admin-uploads'
    AND public.user_has_scope(auth.uid(), ARRAY['ADMIN', 'SUPER_ADMIN'])
  );

CREATE POLICY "admin-uploads: service role manages all"
  ON storage.objects FOR ALL
  USING (bucket_id = 'admin-uploads' AND current_setting('role') = 'service_role');

-- ============================================================================
-- SIGNED URLS (documented, no SQL required)
-- ============================================================================
-- All four buckets are private. Any access pattern beyond "owner viewing
-- their own file" or "admin viewing via RLS" (e.g. a member viewing another
-- approved member's profile photo) MUST go through the backend API, which
-- validates business rules (profile_visibility, photo_visibility,
-- is_profile_approved, conversation membership) and then calls
-- supabase.storage.from(bucket).createSignedUrl(path, expirySeconds) using
-- the service-role key. Recommended expiries: profile-photos 1 hour,
-- voice-messages 1 hour, verification-documents 5 minutes (minimize exposure
-- window for identity documents), admin-uploads 15 minutes.
