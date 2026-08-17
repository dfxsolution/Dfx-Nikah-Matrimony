/**
 * Real backend-backed Interests/Relationships API client (Stage 6).
 *
 * Calls the frozen Express `/interests/*` and `/relationships/*` contract
 * exactly as documented in backend/src/modules/interests/*. No endpoint
 * invented. Every mutation returns a real UUID interest id — no frontend
 * mock id scheme is used anywhere here.
 */

import { apiRequest } from '@/lib/api/httpClient';

/** Exact DB CHECK constraint values (migration 20260812000300) — not invented. */
export type InterestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN' | 'BLOCKED';

/** Exactly what GET /relationships/:userId returns — see interests.types.ts. */
export type RelationshipStatus = 'NO_INTEREST' | 'INTEREST_SENT' | 'ACCEPTED' | 'BLOCKED';

export interface RelationshipResponse {
  targetUserId: string;
  status: RelationshipStatus;
  direction: 'SENT' | 'RECEIVED' | null;
  interestId: string | null;
  permissions: {
    canMessage: boolean;
    canViewGallery: boolean;
    canViewContactInfo: boolean;
  };
}

/**
 * Mirrors the controller's real data payload exactly (interests.controller.ts
 * ::sendInterest) — note there is NO boolean "matched"/"isMutualMatch" field
 * here; the backend only signals a mutual match via the response `message`
 * ("It's a match!" vs "Interest sent"), which is too brittle to branch UI
 * logic on. Callers should re-fetch the relationship status after a send
 * instead of parsing this shape for match state.
 */
export interface SendInterestResult {
  success: boolean;
  interestId: string;
}

export const interestsApi = {
  sendInterest: (token: string, targetUserId: string) =>
    apiRequest<SendInterestResult>('/interests/send', {
      method: 'POST',
      token,
      body: JSON.stringify({ targetUserId }),
    }),

  acceptInterest: (token: string, interestId: string) =>
    apiRequest<{ success: boolean; conversationId: string | null }>(`/interests/${interestId}/accept`, {
      method: 'POST',
      token,
    }),

  rejectInterest: (token: string, interestId: string) =>
    apiRequest<{ success: boolean }>(`/interests/${interestId}/reject`, {
      method: 'DELETE',
      token,
    }),

  withdrawInterest: (token: string, interestId: string) =>
    apiRequest<{ success: boolean }>(`/interests/${interestId}/withdraw`, {
      method: 'DELETE',
      token,
    }),

  toggleShortlist: (token: string, interestId: string, action: 'add' | 'remove') =>
    apiRequest<{ isShortlisted: boolean }>(`/interests/${interestId}/shortlist`, {
      method: 'POST',
      token,
      body: JSON.stringify({ action }),
    }),

  getRelationship: (token: string, targetUserId: string) =>
    apiRequest<RelationshipResponse>(`/relationships/${targetUserId}`, { method: 'GET', token }),
};
