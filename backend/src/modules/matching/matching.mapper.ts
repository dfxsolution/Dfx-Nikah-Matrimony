import { CandidateProfileRow, OwnProfileSummary } from '../../repositories/matching.repository';
import { MatchProfileResponse } from './matching.types';

function ageFromDob(dob: string | null): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age;
}

/**
 * DOCUMENTED PLACEHOLDER HEURISTIC — explicitly NOT an AI/ML recommendation
 * engine. No such engine exists yet (the `matches` table that would hold a
 * real algorithm's output is empty for every real user — nothing populates
 * it). This is a simple, deterministic, fully-explained scoring function so
 * "best"-sort and recommendations have *something* principled to rank by
 * until a real engine is built:
 *   base 30
 *   + 30 if same sect as the caller's own profile
 *   + 20 if same religious_practice as the caller's own profile
 *   + 20 if age is within 5 years of the caller's own age
 * Capped at 100. Replace this function wholesale when a real engine exists
 * — it is intentionally isolated here, not spread across the query layer.
 */
export function computeHeuristicScore(caller: OwnProfileSummary | null, candidate: CandidateProfileRow): number {
  let score = 30;

  if (caller?.sect && candidate.sect && caller.sect.toLowerCase() === candidate.sect.toLowerCase()) {
    score += 30;
  }
  if (
    caller?.religious_practice &&
    candidate.religious_practice &&
    caller.religious_practice.toLowerCase() === candidate.religious_practice.toLowerCase()
  ) {
    score += 20;
  }

  const callerAge = ageFromDob(caller?.date_of_birth ?? null);
  const candidateAge = ageFromDob(candidate.date_of_birth);
  if (callerAge !== null && candidateAge !== null && Math.abs(callerAge - candidateAge) <= 5) {
    score += 20;
  }

  return Math.min(score, 100);
}

export function toMatchProfileResponse(
  row: CandidateProfileRow,
  user: { first_name: string | null; last_name: string | null; email_verified_at: string | null } | undefined,
  photos: string[],
  compatibilityScore: number,
  isVerified: boolean,
  isPremium: boolean,
): MatchProfileResponse {
  const name = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || 'Member';
  return {
    id: row.user_id,
    name,
    age: ageFromDob(row.date_of_birth),
    height: row.height_cm,
    location: { city: row.city, country: row.country },
    profession: row.profession,
    education: row.education_level,
    sect: row.sect,
    religiousPractice: row.religious_practice,
    // CHECKPOINT 4G: backend-derived from the Subscriptions domain,
    // replacing the hardcoded-false placeholder from Checkpoint 4B.
    isPremium,
    // CHECKPOINT 4F: identity-verified (verification_documents.status =
    // 'APPROVED'), no longer the email-confirmation proxy used since 4C.
    isVerified,
    isOnline: false, // no presence tracking exists yet — documented no-op
    lastActive: null, // same gap as Profile module's lastActive (4B), not fixed here either
    compatibilityScore,
    photos,
    mutualInterests: [], // requires a real preferences/interests-overlap engine — not fabricated
    about: row.about_me,
  };
}
