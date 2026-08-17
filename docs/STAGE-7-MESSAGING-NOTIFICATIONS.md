# Stage 7 — Messaging + Notifications Frontend Integration

Checkpoint report. Backend Messaging/Notifications modules were pre-existing
and frozen; no backend code or schema was touched this stage.

## 1. Files changed

**New (real backend integration):**
- `src/features/chat/api/messagingApi.ts` — all 9 `/messages/*` endpoints
- `src/features/chat/utils/messageMapper.ts` — flat `MessageResponse` → polymorphic `ChatMessage` (`toChatMessage`)
- `src/features/notifications/api/notificationApi.ts` — all 4 `/notifications/*` endpoints

**Rewritten:**
- `src/features/chat/types/index.ts` — `MessageType` narrowed to the real DB enum (`TEXT|VOICE|SYSTEM_NOTICE|INTEREST_ACCEPTED`); dropped `Conversation` type (superseded by the backend's own `ConversationResponse`)
- `src/features/chat/hooks/useChatQueries.ts` — `useConversations` (20s poll), `useMessages` (cursor `useInfiniteQuery`, 5s poll), `useSendMessage`, `useMarkMessageRead`, `useArchiveConversation`, `useBlockUser`, `useGetOrCreateConversation`, `useVoiceUploadUrl`, `useVoicePlaybackUrl`
- `src/features/chat/components/layout/ChatLayout.tsx` — removed hardcoded `conv-1`/`u-1` defaults; real get-or-create on `?recipient=`; profile enrichment now via `useMatchDetail` (Stage 6's real `GET /matches/:id`, same target user); Block/Archive wired to real endpoints
- `src/features/chat/conversations/components/ConversationList.tsx`, `messages/components/{ChatWindow,MessageComposer,MessageBubble}.tsx` — real data, cursor "load earlier messages", real voice playback via signed URL, `isMe` compares against the authenticated user's real id (was `=== 'me'`)
- `src/features/notifications/types/index.ts` — `AppNotification` now mirrors the real `NotificationResponse` (previously typed against `EventType`, which was missing 3 real backend values)
- `src/features/notifications/hooks/useNotificationQueries.ts` — `useNotifications`, `useUnreadCount` (30s poll, backend-computed), `useMarkNotificationRead`, `useMarkAllRead`
- `src/features/notifications/components/dropdown/NotificationDropdown.tsx`, `src/app/(app)/notifications/page.tsx` — React Query cache is now the source of truth (replaces the Zustand store)

**Deleted (confirmed zero references before deletion):**
- `src/features/chat/api/chatService.ts` (mock), `src/stores/chat.store.ts`, `src/repositories/chat.repository.ts`
- `src/features/relationship/` (entire mock domain — the substring-hack relationship hook flagged in Stage 6; Messaging was its last consumer, now switched to the real `features/interests/hooks/useRelationship.ts`)
- `src/features/notifications/api/notificationService.ts` (mock), `src/features/notifications/store/useNotificationStore.ts`, `src/stores/notification.store.ts`
- `src/lib/mock/messages.ts`, `src/lib/mock/notifications.ts`

## 2. APIs integrated
All 9 requested Messaging endpoints + all 4 Notifications endpoints, each verified live against real local Supabase (§8), not just read from source: `GET/POST /messages/conversations`, `DELETE /messages/conversations/:id`, `GET/POST /messages/:conversationId`, `PATCH /messages/:id/read`, `POST /messages/:conversationId/voice-upload-url`, `GET /messages/:id/voice-url`, `POST /messages/:userId/block`, `GET /notifications`, `GET /notifications/unread-count`, `POST /notifications/mark-all-read`, `PATCH /notifications/:id/read`.

## 3. Mock data removed/replaced
All conversation/message/notification mock data removed. Real cursor pagination for messages (backend's own `nextCursor`, never re-derived); real 20-item conversation pagination; unread badge now reads the dedicated backend-computed endpoint instead of counting a locally-fetched page (the exact mismatch flagged in the audit).

## 4. Stores consolidated/retained
- **Removed**: `stores/chat.store.ts` + `repositories/chat.repository.ts` (dead, zero real consumers), `features/notifications/store/useNotificationStore.ts` + `stores/notification.store.ts` (dead), `features/relationship/*` (dead once Messaging switched to the real relationship hook).
- **Retained unchanged**: `services/storefront/interaction.service.ts` / `chatModerationService.ts` — the latter is now explicitly documented as a client-side UX pre-check only; the backend's own moderation (`messaging.moderation.ts`) is the real enforcement, and a backend 400 rejection surfaces through the same warning dialog.
- React Query cache is now the sole source of truth for conversations/messages/notifications — no domain store for any of it.

## 5. UI logic changed
- No layout/visual redesign. Removed: hardcoded `'me'`/`conv-1`/`u-1` defaults (now real ids, real empty-state); fictional `isOnline`/`lastSeen` presence line in the chat header and profile sidebar (backend always returns false/null — same standing decision as Stage 6's Matching fictional-field cleanup); "Mutual Interests" chips in the chat profile sidebar (backend always returns `[]`).
- Voice message playback is now wired for real (signed URL fetched on tap, plays via a real `<audio>` element) — voice message *recording/sending* has no frontend UI at all, before or after this stage, and none was built (would be new UI, not a data-source swap — out of scope per your no-redesign instruction).
- "Delete Conversation" button now calls the real per-participant archive endpoint under the hood; copy/UX unchanged.
- "Block" button now calls the real block endpoint (sets the underlying `interests` row to `BLOCKED`); "Report" has no backend endpoint and remains a local acknowledgement only, same as Matching/Interests' prior decision.

## 6. Backend changes
None. No genuine frozen-contract defect was found — both domains were already fully covered by existing endpoints (confirmed by the pre-implementation audit and by 20+ live-verified request/response pairs in §8).

## 7. Security verification
- `senderId` is never sent by the frontend on message send (backend derives it from JWT regardless).
- Live-verified: messaging without an accepted mutual interest → 403; blocked user's send attempt → 403; own-message mark-read → 400; non-participant conversation access → **404** (not 403 — preserved exactly, no existence leak introduced); unauthenticated → 401.
- Notification `description` field never contains message content (backend deliberately excludes it — confirmed by reading `notification.service.ts::emitMessageReceived`); frontend renders exactly what the backend returns, nothing synthesized.
- Backend's own message moderation (contact-info/URL/payment detection) is the real enforcement; the client-side regex check is documented as a pre-check only, not relied upon for security.

## 8. Tests
Manual integration testing against the running local backend + local Supabase (real, not mocked), using disposable throwaway users cleaned up afterward:
messaging-without-eligibility→403; send interest→accept→get-or-create conversation (200, real UUID); idempotent get-or-create (same conversation id both directions); list conversations (real `partners`/`lastMessage` shape); send TEXT message (real shape, `status:SENT`); moderation-rejected send→400; cursor-paginated message list (`limit=1` → single item + correct `nextCursor` behavior); mark message read (200) and own-message mark-read→400; non-participant read→404 (not 403); voice-upload-url→201 with real signed URL; block user→200, then blocked user's send→403; archive conversation→200; notification unread-count reflects real emitted events (interest received + message received = 2); notification list shape matches exactly; mark-all-read→200,count; unread-count→0 after; unauthenticated→401.

Backend regression suite re-run unmodified: **228/228 passing** (same baseline as Stage 6 — no backend code changed).

## 9. TypeScript/ESLint status
- `npx tsc --noEmit`: **0 errors** on the frontend project.
- `npx eslint` on every touched Messaging/Notifications file: **0 errors, 0 warnings** (clean exit code 0).

## 10. Remaining gaps
- **Voice message recording UI** — never existed before this stage, still doesn't; would be new UI, not a data-source swap, so out of scope per your instructions. Playback (received voice messages) is fully wired.
- **`is_archived` on notifications** has no set/dismiss endpoint (documented backend gap, not fixed — no UI was built for it, consistent with "do not invent endpoints").
- **Conversation search** (`search` query param) is accepted by the backend but not yet implemented server-side (per the backend's own docs) — the frontend still filters client-side on the fetched page only, same limitation as before, not a regression.
- **"System" notification tab** on the full notifications page will show fewer items than before against real data, since `SYSTEM_ANNOUNCEMENT` was never implemented backend-side (by design, per `notification.types.ts`'s own comment) — not a bug, a pre-existing, documented backend scope boundary.

## 11. Recommended next checkpoint
Not proceeding to Verification, Payments, Admin, or Super Admin per your instruction. Awaiting your approval to continue.
