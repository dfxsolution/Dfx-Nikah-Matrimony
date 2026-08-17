/** Exact enum from the DB CHECK constraint (migration 20260812000300) — not invented. */
export type InterestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN' | 'BLOCKED';

/**
 * Exactly the 4 states documented in docs/API-REQUIREMENTS.md INTEREST.004.
 * REJECTED/WITHDRAWN interests are treated as NO_INTEREST (no active
 * relationship) — they're terminal/inactive, not one of the 4 special ones.
 * `direction`/`interestId` are additive fields beyond the documented
 * response shape (safe — unknown fields don't break existing clients) that
 * disambiguate PENDING's direction, which the 4-state enum alone cannot.
 */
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
