# Stage 16 — Staging Deployment Readiness Audit

Audit only. Nothing deployed, no cloud resources created, no commits made.

## 1. Current repository state

- Branch: `feature/dfx-nikah-frontend` (not `main`).
- Working tree: dirty — 137 changed/untracked paths (expected: no commits made across Stages 8–15 per your standing instruction).
- No `.env*` file is tracked by git (`git ls-files | grep .env` → empty).
- `.gitignore` covers `.env*` (unanchored pattern — matches `backend/.env`, `.env.local`, `supabase/.env` at any depth), `backend/node_modules/`, `backend/dist/`, `.next/`, `.vercel`. `supabase/seed.sql` is deliberately tracked (non-sensitive reference data only — plans, countries — documented inline in `.gitignore`).
- Frontend (`src/`, root Next.js config) and backend (`backend/`) both live in this single repository — confirmed, no split-repo surprise.
- **No secrets found tracked in git.**

## 2. Frontend environment audit

- **Local API URL**: `NEXT_PUBLIC_API_BASE_URL` → local backend (`http://localhost:4000/api/v1`-shaped value confirmed present, value not printed).
- **Staging requirement**: `NEXT_PUBLIC_API_BASE_URL` must be set to the staging backend's real public URL (e.g. `https://api-staging.<domain>/api/v1`) at deploy time — the code has zero hardcoded fallback to a production/staging URL; only a hardcoded `localhost:4000` *default* exists in `httpClient.ts` for local dev convenience, which staging must override via env, not code change.
- Only **one** `NEXT_PUBLIC_*` variable is referenced anywhere in the frontend (confirmed by full-repo grep) — no other client env dependency exists.

## 3. Backend environment audit

Complete, confirmed list (from `backend/src/config/env.ts` — the single source of truth, fails fast on boot if a required one is missing):

| Variable | Required? | Local | Staging | Production |
|---|---|---|---|---|
| `NODE_ENV` | No (defaults `development`) | `development` | `staging`/`production` | `production` |
| `PORT` | No (defaults 4000) | 4000 | hosting-assigned | hosting-assigned |
| `API_VERSION` | No (defaults `v1`) | v1 | v1 | v1 |
| `CORS_ORIGINS` | No (defaults `localhost:3000`) | localhost:3000 | staging frontend URL | production frontend URL |
| `SUPABASE_URL` | **Yes** | local Supabase | staging Supabase project URL | production Supabase project URL |
| `SUPABASE_ANON_KEY` | **Yes** | local anon key | staging anon key | production anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Yes** | local service key | staging service key | production service key |
| `RAZORPAY_KEY_ID` / `KEY_SECRET` / `WEBHOOK_SECRET` | No (deliberately optional — `NotConfiguredPaymentGateway` fallback) | absent | **deferred, do not set** | deferred until business approval |
| `LOG_LEVEL` | No (defaults `dev`) | dev | info/combined | combined |

No JWT secret variable exists or is needed — Supabase Auth itself issues/verifies JWTs; the backend only ever uses the 3 Supabase variables above.

**Service-role secrets confirmed backend-only**: zero references to `SERVICE_ROLE`/`service_role` found anywhere in `src/` (frontend).

## 4. Supabase environment strategy

No cloud project created (per instruction). Prerequisites for a real staging Supabase project:
1. A new Supabase project (staging tier/plan of your choice).
2. Apply all 20 existing migrations in `supabase/migrations/` in order (`supabase db push` or `supabase migration up` against the staging project) — no new migrations required, schema is frozen.
3. Seed strategy: run `supabase/seed.sql` once against staging (safe — reference-only data: subscription plans, countries; explicitly documented as containing no user/test data).
4. Storage buckets: the 4 private buckets (profile-photos, verification-documents, voice-messages, and the 4th confirmed-private bucket from migration `20260812001100`) must be created with identical `public=false` policies — these are defined in migration SQL, so they're created automatically by the migration step above, not a manual dashboard step.
5. Auth configuration: enable email/password provider (matches current local setup); confirm email templates/redirect URLs point at the staging frontend domain once known.
6. Backend env vars (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) must be swapped to the staging project's values — the existing local Supabase database itself is untouched by this audit.

## 5. Backend hosting readiness

- **Build command**: `npm run build` → `tsc -p tsconfig.json` (compiles to `backend/dist/`).
- **Start command**: `npm run start` → `node dist/server.js`.
- **Health endpoint**: `GET /api/v1/health` (mounted at `apiBase` in `app.ts`) — usable for hosting-platform health checks.
- **PORT behavior**: reads `process.env.PORT`, defaults to 4000 if unset — compatible with any host that injects `PORT` (Render/Railway/Fly/etc. all do this).
- **CORS**: `CORS_ORIGINS` (comma-separated) must include the staging frontend's exact origin, or every browser request from the deployed frontend will be blocked — this is the one setting that **must** be set correctly or the whole app breaks post-deploy.
- **Swagger**: `/api/docs` is unconditionally mounted (no env gate) — recommend restricting or removing public access to Swagger in staging/production (currently a stage-16 *finding*, not fixed, per your "audit only" instruction).
- No other hosting-specific issues found (no filesystem writes, no hardcoded paths, no native/binary dependencies beyond standard npm packages).

## 6. Vercel frontend readiness

- Build: confirmed clean in Stage 15 (`next build`, exit 0, all routes compiled).
- Env vars needed on Vercel: only `NEXT_PUBLIC_API_BASE_URL` (set to the staging backend's URL).
- **Image config gap — real finding**: `next.config.ts`'s `images.remotePatterns` only allowlists 4 demo/placeholder hosts (`i.pravatar.cc`, `images.unsplash.com`, `images.pexels.com`, `lh3.googleusercontent.com`). Real user-uploaded content (profile photos, verification images) is served via **signed Supabase Storage URLs** and rendered through `next/image` (`SafeImage` wrapper, used in `ProfileCard`/`profile/[id]` page) — the Supabase storage hostname is **not** in the allowlist. Next.js will reject these images at render time in any environment (including local, if ever visually tested) once a real photo URL is rendered. **This must be fixed before staging** — add the Supabase project's storage hostname (`<project-ref>.supabase.co`, or the staging project's equivalent) to `remotePatterns`.
- No other runtime-specific assumptions found (no `fs`/Node-only APIs in client components, no hardcoded absolute production URLs anywhere in `src/`).

## 7. Production safety

- ✅ No local API URLs hardcoded as fallback-of-record — only a dev-convenience default, always overridable by env.
- ✅ No service-role key in frontend (confirmed, zero matches).
- ✅ No Razorpay secret in frontend (Razorpay is entirely backend-only; frontend only ever receives the public `keyId` from a live API response, never a secret).
- ✅ No test credentials committed (no `.env*` tracked at all).
- ✅ No hardcoded production URLs found anywhere.
- ✅ No local-Supabase-specific dependency in code — all Supabase access goes through env-configured `SUPABASE_URL`, swappable per environment.

## Environment variable checklist (for staging deploy)

**Frontend (Vercel)**: `NEXT_PUBLIC_API_BASE_URL`
**Backend (hosting platform)**: `NODE_ENV=staging`, `PORT` (platform-assigned), `CORS_ORIGINS` (staging frontend URL), `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `LOG_LEVEL` (optional). `RAZORPAY_*` — intentionally left unset (deferred).

## Deployment order (when approved)

1. Create staging Supabase project → apply migrations → run seed.sql → verify storage buckets.
2. Fix `next.config.ts` image allowlist to include the staging Supabase storage hostname.
3. Deploy backend to chosen host with the env vars above; verify `/api/v1/health` responds.
4. Set `CORS_ORIGINS` on the backend to the (soon-to-exist) Vercel frontend URL.
5. Deploy frontend to Vercel with `NEXT_PUBLIC_API_BASE_URL` pointed at the live staging backend.
6. Smoke-test the full flow (register → profile → matching → messaging → verification) against staging, same as Stage 14/15's local smoke tests.
7. Razorpay remains deferred — no payment testing in staging until business approval.

## 8. Remaining blockers

1. **Critical, must-fix before staging**: `next.config.ts` image `remotePatterns` missing the Supabase storage hostname — real user photos/verification images will fail to render via `next/image`.
2. No staging Supabase project exists yet (expected — not created this stage, per instruction).
3. No staging backend hosting target chosen/configured yet.
4. Swagger (`/api/docs`) has no environment gate — recommend restricting before any public staging exposure (non-critical, a hardening recommendation).
5. Razorpay remains deferred by business decision — not a blocker for staging itself, only for real payment testing.
