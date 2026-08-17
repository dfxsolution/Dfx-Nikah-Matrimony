# CHECKPOINT 4E — Notifications

## Pre-coding audit
Inspected `notificationService.ts`, `notifications/types`, `useNotificationQueries.ts`, `useNotificationStore.ts`, `events/types`.

**Frontend has**: list, unread count (derived in Zustand only), mark-read / mark-all-read, priority, actor, deepLink, actions, isArchived.
**Frontend does NOT have**: notification preferences, delete/dismiss UI, polling (`refetchInterval` is present but commented out).

**Schema findings** (no migration needed): `notifications.type` is `VARCHAR(100)` with **no CHECK constraint**, so no type migration is required. RLS already grants members only SELECT/UPDATE — there is **no INSERT policy or grant** for `authenticated`, so members structurally cannot create notifications. Existing indexes `(user_id, created_at DESC)` and the partial `(user_id, is_read) WHERE is_read = FALSE` already cover listing, ordering, the unreadOnly filter and the unread count — **no speculative index added**.

**Zero migrations were required for this checkpoint.**

## API inventory — NOTIF.001–004, no additions
| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/notifications` | Bearer | List (limit/offset/unreadOnly) |
| PATCH | `/notifications/{id}/read` | Bearer, owner | Mark one read |
| POST | `/notifications/mark-all-read` | Bearer | Mark all read, returns count |
| GET | `/notifications/unread-count` | Bearer | Persisted unread count |

No endpoint was invented, and deliberately **no create endpoint exists** — notifications are backend-emitted only.

## Notification types implemented
`INTEREST_RECEIVED`, `INTEREST_ACCEPTED`, `INTEREST_DECLINED`, `NEW_MATCH`, `MESSAGE_RECEIVED` — every one already present in the frontend's `EventType` union.

**Deliberately not implemented**: `PROFILE_VIEWED` (no view tracking exists anywhere), `SYSTEM_ANNOUNCEMENT` (admin-generated → Admin checkpoint), `PAYMENT_SUCCESS` (Payments checkpoint), and shortlist/withdraw events (no type exists in the enum, and "you were shortlisted" would leak one member's private curation of another).

## Architecture — single creation service
`notification.service.ts` owns all creation. Interests and Messaging call typed `emit*` helpers; no module inserts notification rows directly and no controller contains notification logic. Verification/Subscriptions/Payments will attach to the same service later.

Two invariants enforced in every emitter:
1. **Recipient is derived from the business event**, never from a request payload — `emitInterestAccepted` reads `interest.from_user_id` off the committed row, `emitMessageReceived` reads conversation membership.
2. **Emission never fails the originating operation** — a failed notification insert is logged and swallowed. Emitters are called only *after* the business write commits, so a failed operation produces no notification.

## Event sources wired
| Event | Recipient | Type |
|---|---|---|
| Interest sent | target | `INTEREST_RECEIVED` |
| Interest re-sent after reject/withdraw | target | `INTEREST_RECEIVED` |
| Interest accepted | original sender | `INTEREST_ACCEPTED` |
| Interest rejected | original sender | `INTEREST_DECLINED` |
| Mutual interest (reverse-pending send) | both users | `NEW_MATCH` |
| Message sent | conversation counterpart | `MESSAGE_RECEIVED` |

## Content & privacy
All copy is generated from trusted backend templates — no client-supplied text or HTML is ever stored. `deepLink` and `actions[].url` are always internal app paths produced by an emitter (asserted by a test that every URL starts with `/`); no user-supplied URL is stored. **Message content is deliberately excluded** from message notifications (a test asserts the secret message body appears nowhere in the notification payload) since notification rows surface in contexts a private message should not. `INTEREST_DECLINED` copy is neutral and names no one.

## Duplicate handling
Notifications correspond strictly to successful business events — a duplicate interest returns 409 and produces **no** notification (asserted by test). No dedup layer was built: per this checkpoint's guidance, there is no evidence the product requires one. One notification per received message; whether message bursts should aggregate is flagged below as a product decision, not silently decided.

## Security results
- Unauthenticated: 401 on all endpoints.
- No create endpoint (404), **and** a direct DB insert as an authenticated member fails — proven by a test that bypasses the API entirely and hits PostgREST with a member JWT.
- Cross-user list isolation verified (zero id overlap between two members).
- IDOR: marking another member's notification returns 404 **and** the row genuinely stays unread for its real owner (verified via service-role read).
- `mark-all-read` affects only the caller (verified against a second member's count).

## Test results
**97/97 pass** (19 auth + 10 profile + 12 matching + 12 interests + 25 messaging + 19 notifications), all against real local Supabase. Checkpoint 3B's 10/10 pgTAP suite re-verified. Cross-domain tests exercise the real business services end-to-end — no notification rows are inserted manually in any test.

## Frontend compatibility findings
1. `getNotifications` returns a **bare array**; backend returns the standard `{ success, message, data }` envelope.
2. **Unread count is Zustand-derived** from the fetched page — with pagination that under-counts. The backend `/unread-count` endpoint should become the source of truth.
3. Frontend `EventType` includes 3 types with no backend emitter yet (`PROFILE_VIEWED`, `SYSTEM_ANNOUNCEMENT`, `PAYMENT_SUCCESS`) — the UI must tolerate their absence.
4. `markAllAsRead` exists in the service but has **no React Query mutation hook** — only a local Zustand action; it never reaches an API today.
5. No polling configured (`refetchInterval` commented out) — Phase 1 in-app notifications need it enabled at integration.
6. Frontend ids are strings like `n1`/`u1`; backend uses UUIDs.
7. `actor.avatar` is optional frontend-side and `null` (not absent) backend-side when a member has no photo.

## Remaining risks
- **Message-notification volume**: one per message could be noisy in an active conversation. Aggregation is a product decision, deliberately not invented here.
- **`is_archived` has no endpoint** — the column exists and is respected by list queries, but nothing can set it (no documented dismiss API, no frontend UI). Flagged rather than invented.
- **Admins retain blanket SELECT on `notifications`** (from migration 005). Unlike the messaging equivalent removed in 4D, no instruction covered it here and notification metadata is less sensitive than message bodies — but it does reveal who interacts with whom. Left unchanged deliberately; recommend an explicit decision during the Admin checkpoint.
- Notification emission is fire-and-forget; a transient DB failure silently drops a notification (logged). Acceptable for in-app notifications, would need an outbox/retry if email/push are added later.
