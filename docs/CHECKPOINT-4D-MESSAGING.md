# CHECKPOINT 4D — Messaging

## Pre-coding audit — findings
Inspected `chatService.ts`, `chat/types/index.ts`, `useChatQueries.ts`, `MessageComposer.tsx`, `chatModerationService.ts`.

**Frontend capabilities that DO exist**: conversation list, conversation detail, text composer, message history, unread count, relationship gating (composer is hidden unless `relationship.status === 'ACCEPTED'`, separate notice when `BLOCKED`), message status, voice messages (in mock display data only), pinned/archived flags.

**Frontend capabilities that DO NOT exist** (and were therefore NOT built): typing indicators (no UI or API anywhere), attachments/images/documents — the composer explicitly renders *"Attachments & contact sharing disabled for safety"* and has no file input, message editing, message deletion (individual messages), polling (the query hooks use plain `useQuery` with no `refetchInterval`).

## API inventory + one classified change
MESSAGE.001–007 implemented as documented. **Three additions, explicitly classified as API-inventory changes rather than silently invented:**
1. `POST /messages/{conversationId}/voice-upload-url` — MESSAGE.003 accepts a voice `url`, but nothing in the inventory explains how a client obtains one for a **private** bucket. Without this, voice messages are unimplementable without making the bucket public (explicitly prohibited).
2. `GET /messages/{id}/voice-url` — same reason, for playback. Private bucket ⇒ playback requires a short-lived signed URL.
3. **MESSAGE.007 (Block User) was implemented, not deferred.** The general block/report backlog was deferred at Checkpoint 4C, but block is documented *inside the Messaging inventory* as MESSAGE.007, and the composer already renders a `BLOCKED` state that nothing could previously produce. It qualifies as "required by the Messaging domain."

## Relationship → conversation rule (single, non-conflicting)
**An `interests.status = 'ACCEPTED'` row must exist between the two users, in either direction.** This reuses the exact definition of mutual match established in Checkpoint 4C — no second relationship model is introduced, and the separate `matches` candidate-scoring table is deliberately not consulted. Matches the frontend composer's gating exactly. Enforced server-side at conversation creation **and re-checked on every send** (an interest can be blocked after a conversation exists). Subscription tier and verification status are **not** part of the rule — nothing in the frontend or inventory conditions messaging on them, and inventing such a gate would be an unmandated product decision. `canMessage` / `isMatched` / `senderId` / `conversationId` from the client are never trusted.

## Conversation creation
Backend-mediated via service-role (no client INSERT policy on `conversation_participants`, per the Checkpoint 3B decision, reaffirmed). Flow: authenticate → validate target ≠ self → verify ACCEPTED interest through the **caller's own RLS-scoped client** (so elevation cannot bypass eligibility) → look up by `pair_key` → insert conversation + both participants → roll back the conversation if the participant insert fails. `conversations.pair_key` (order-independent, `UNIQUE`) makes "one conversation per pair" a **database invariant**; a `23505` on concurrent creation re-reads instead of failing, so both racers converge on the same conversation.

## Message authorization model
`sender_id` always comes from the verified JWT — a body-supplied `senderId` is discarded (test asserts this explicitly; the frontend currently sends `senderId: 'me'`, which is ignored). Every read/write asserts conversation participation first, returning **404 rather than 403** for non-participants so conversation existence never leaks. `SYSTEM_NOTICE`/`INTEREST_ACCEPTED` are rejected from clients — a member cannot forge official-looking system messages.

## Storage / voice
Private `voice-messages` bucket, unchanged. The client never supplies a URL — it supplies a **storage key**, which must start with the sender's own user id (rejected with 403 otherwise, so a caller cannot attach someone else's private audio to their own message). Upload uses a scoped signed upload URL; playback uses a 1-hour signed URL issued only to conversation participants. No binary data in Postgres; bucket stays private.

## Pagination
**Cursor** pagination for messages (base64url of `created_at|id`), newest-first. Chosen over offset because message history grows unbounded and offset paging drifts as new messages arrive mid-scroll. The `id` tiebreaker guarantees deterministic ordering when timestamps collide. Conversations keep the documented `limit`/`offset` (bounded list, `search` accepted but not yet implemented — documented, not silently dropped). No third pagination convention introduced.

## Database changes (2 migrations)
- `20260812001900` — `conversations.pair_key` UNIQUE invariant; composite index `messages(conversation_id, created_at DESC, id DESC)` matching the cursor query exactly; **removed blanket ADMIN/SUPER_ADMIN read of all conversations and messages** (migration 004 granted it, but no message-moderation requirement is documented anywhere in the API inventory; private matrimonial conversations are highly sensitive).
- `20260812002000` — **real bug fix found in live testing**: `conversation_participants`' SELECT policy allowed a member to see only *their own* membership row, never their counterpart's. Consequences: the conversation list could never resolve a partner name, and sending failed with 404. Fixed via a SECURITY DEFINER helper (`is_conversation_participant`) to avoid the self-referential recursion trap fixed for `user_roles` in Checkpoint 3B. Non-participants still see nothing; nobody gained write access.

## Security / RLS results
ANON blocked (401); MEMBER sees only own conversations; non-participant cannot read, send, or mark-read (404, IDOR attempts covered); sender spoofing ignored; a member cannot clear another member's unread counter (self-only UPDATE policy retained); admins no longer have blanket message access.

## Concurrency results
8 simultaneous `get-or-create` → exactly 1 conversation row (DB-enforced). 5 simultaneous sends → all 5 persist, none lost. Cursor paging verified to cover every message exactly once with no cross-page duplicates.

## Realtime
**Not implemented**, per the approved Phase 1 = REST + polling architecture. The model is Realtime-ready: messages are append-only rows with a monotonic `(created_at, id)` ordering key, so a future subscription can stream inserts without changing the schema or the response contract.

## Frontend compatibility findings (for the later integration checkpoint)
1. `getMessages` returns a **bare array**; the backend returns `{ data, nextCursor }`. The hook has no infinite-query wiring (a code comment already acknowledges this).
2. `getConversations` returns a bare array; backend wraps in the standard envelope.
3. Frontend `MessageType` includes `IMAGE`, `DOCUMENT`, `INTEREST_DECLINED`, `PREMIUM_NOTICE` — none exist in the DB CHECK constraint and none are sendable from the composer.
4. Frontend `MessageStatus` includes `SENDING`/`FAILED` — client-only optimistic states, never persisted (correct as-is).
5. Frontend uses string ids like `conv-1`, `u-1`, and sends `senderId: 'me'` — all UUIDs server-side, `senderId` ignored.
6. `Conversation.participants` is a bare array on the frontend vs. the documented `partners` field — the backend follows the **documented** MESSAGE.001 contract (`partners`).
7. **Moderation was frontend-only and therefore unenforced** — trivially bypassed by calling the API directly. Now enforced server-side with equivalent rules (duplicated in `messaging.moderation.ts`; should become a shared package at integration time).
8. No polling interval configured in the query hooks — Phase 1 polling needs `refetchInterval` added during integration.

## Test results
**78/78 automated tests pass** (19 auth + 10 profile + 12 matching + 12 interests + 25 messaging), all against real local Supabase. Checkpoint 3B's 10/10 pgTAP security suite re-verified after every migration.
