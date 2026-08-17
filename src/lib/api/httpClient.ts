/**
 * Shared authenticated HTTP client for every real backend-integrated domain
 * (Auth — Phase 5A, Profile — Stage 5, and any later domain).
 *
 * Single place that:
 *  - points at the Express backend (NEXT_PUBLIC_API_BASE_URL)
 *  - unwraps the backend's standardized {success,message,data} envelope
 *  - translates a non-success response into a thrown ApiRequestError
 *
 * Do NOT duplicate this unwrap-and-throw logic in individual API modules —
 * every domain's `*Api.ts` file should call `apiRequest`/`apiRequestForm`
 * instead of calling `fetch` directly.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api/v1';

export class ApiRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

interface Envelope<T> {
  success?: boolean;
  message?: string;
  code?: string;
  data?: T;
}

async function unwrap<T>(res: Response): Promise<T> {
  let body: Envelope<T> | null = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok || !body?.success) {
    throw new ApiRequestError(
      body?.message || `Request failed with status ${res.status}`,
      res.status,
      body?.code
    );
  }

  return body.data as T;
}

/** JSON request (GET/PATCH/POST/DELETE with a JSON body). Pass `token` to attach `Authorization: Bearer`. */
export async function apiRequest<T>(
  path: string,
  init?: RequestInit & { token?: string }
): Promise<T> {
  const { token, headers, ...rest } = init || {};
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });
  return unwrap<T>(res);
}

/** Multipart/form-data request (file upload). Never set Content-Type manually — the browser must set the boundary. */
export async function apiRequestForm<T>(
  path: string,
  formData: FormData,
  opts: { token?: string; method?: string } = {}
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: opts.method || 'POST',
    headers: opts.token ? { Authorization: `Bearer ${opts.token}` } : undefined,
    body: formData,
  });
  return unwrap<T>(res);
}
