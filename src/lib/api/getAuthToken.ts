/**
 * Single accessor for the current session token, matching the key
 * AuthProvider itself reads/writes (`auth-token` in localStorage — see
 * src/providers/AuthProvider.tsx). Non-auth API modules (Profile, and any
 * future domain) that aren't React components/hooks use this instead of
 * duplicating the localStorage key string.
 */
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth-token');
}
