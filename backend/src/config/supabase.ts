import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * Three distinct Supabase client contexts. Never conflate them:
 *
 * 1. anonClient   — the "publishable" client. Used for operations that must
 *                    go through Supabase Auth's public API surface
 *                    (sign up, sign in, refresh, password reset). Carries no
 *                    user identity of its own; RLS applies as `anon`.
 *
 * 2. userClient(accessToken) — an anon-key client with the caller's own JWT
 *                    attached. Used for anything done "as the logged-in
 *                    user" (checking their own session, reading their own
 *                    roles). RLS applies as `authenticated` + that user's
 *                    auth.uid() — this is the PREFERRED way to read/write
 *                    data on a user's behalf, because RLS still protects it.
 *
 * 3. serviceRoleClient — bypasses RLS entirely (Postgres BYPASSRLS). Used
 *                    ONLY for the specific, documented operations that
 *                    genuinely require elevated privilege and cannot be
 *                    expressed as "the user acting as themselves":
 *                      - assigning the initial MEMBER role after signup
 *                        (user_roles has no self-service INSERT policy —
 *                        role assignment must never be client-controlled)
 *                      - revoking a specific session on logout via the
 *                        Admin API
 *                    This client must NEVER be constructed per-request from
 *                    a value that reached this process from the frontend.
 */

let anonClient: SupabaseClient | null = null;
let serviceRoleClient: SupabaseClient | null = null;

export function getAnonClient(): SupabaseClient {
  if (!anonClient) {
    anonClient = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return anonClient;
}

export function getServiceRoleClient(): SupabaseClient {
  if (!serviceRoleClient) {
    serviceRoleClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  return serviceRoleClient;
}

/** A client scoped to one request's caller — RLS applies as that user. */
export function getUserClient(accessToken: string): SupabaseClient {
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}
