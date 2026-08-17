import { getUserClient } from '../../config/supabase';
import { NotFoundError, ValidationError } from '../../errors/AppError';
import * as matchingRepo from '../../repositories/matching.repository';
import { findStatusForUsers } from '../../repositories/verification.repository';
import { getEntitlementForUsers } from '../subscription/subscription.service';
import { computeHeuristicScore, toMatchProfileResponse } from './matching.mapper';
import { FeedQuery } from './matching.validation';
import { MatchFeedResponse, MatchProfileResponse } from './matching.types';

function opposite(gender: string | null): string | undefined {
  if (gender === 'male') return 'female';
  if (gender === 'female') return 'male';
  return undefined; // non-binary/unset — documented decision: no gender filter applied
}

function dobBoundsFromAgeRange(minAge?: number, maxAge?: number): { minDob?: string; maxDob?: string } {
  const today = new Date();
  const bounds: { minDob?: string; maxDob?: string } = {};
  if (maxAge !== undefined) {
    const d = new Date(today);
    d.setFullYear(d.getFullYear() - maxAge - 1);
    bounds.minDob = d.toISOString().slice(0, 10);
  }
  if (minAge !== undefined) {
    const d = new Date(today);
    d.setFullYear(d.getFullYear() - minAge);
    bounds.maxDob = d.toISOString().slice(0, 10);
  }
  return bounds;
}

async function buildResponses(
  client: ReturnType<typeof getUserClient>,
  rows: matchingRepo.CandidateProfileRow[],
  caller: matchingRepo.OwnProfileSummary | null,
  verifiedOnly: boolean,
): Promise<MatchProfileResponse[]> {
  if (rows.length === 0) return [];

  const userIds = rows.map((r) => r.user_id);
  // CHECKPOINT 4F: isVerified (display badge) AND the verifiedOnly filter
  // both now mean IDENTITY_VERIFIED (verification_documents.status =
  // 'APPROVED'), replacing the email-confirmation proxy used since 4C. Kept
  // consistent deliberately — filtering "verifiedOnly" and then displaying
  // isVerified=false on the results would be a confusing contradiction.
  const [usersMap, photosMap, verificationMap, entitlementMap] = await Promise.all([
    matchingRepo.fetchUsersByIds(client, userIds),
    matchingRepo.fetchPrimaryPhotos(client, userIds),
    findStatusForUsers(client, userIds),
    // CHECKPOINT 4G: isPremium now comes from the Subscriptions domain,
    // replacing the hardcoded-false placeholder from Checkpoint 4B.
    getEntitlementForUsers(client, userIds),
  ]);

  let scored = rows.map((row) => ({
    row,
    user: usersMap.get(row.user_id),
    isVerified: verificationMap.get(row.user_id) === 'APPROVED',
    isPremium: entitlementMap.get(row.user_id) ?? false,
    score: computeHeuristicScore(caller, row),
  }));

  if (verifiedOnly) {
    scored = scored.filter((item) => item.isVerified);
  }

  return scored.map((item) =>
    toMatchProfileResponse(item.row, item.user, photosMap.get(item.row.user_id) ?? [], item.score, item.isVerified, item.isPremium),
  );
}

export async function getFeed(accessToken: string, callerId: string, query: FeedQuery): Promise<MatchFeedResponse> {
  const client = getUserClient(accessToken);

  const caller = await matchingRepo.getOwnProfileSummary(client, callerId);
  if (!caller) {
    throw new ValidationError('Complete your profile before browsing matches');
  }

  const excludeUserIds = [callerId, ...(await matchingRepo.listAcceptedPartnerIds(client, callerId))];
  const { minDob, maxDob } = dobBoundsFromAgeRange(query.minAge, query.maxAge);
  const offset = query.cursor ? parseInt(query.cursor, 10) : 0;
  const limit = query.limit;

  const { rows, total } = await matchingRepo.queryCandidates(client, {
    excludeUserIds,
    gender: opposite(caller.gender),
    minDob,
    maxDob,
    sect: query.sect,
    practice: query.practice,
    locationQuery: query.location,
    sortBy: query.sortBy,
    limit,
    offset,
  });

  let responses = await buildResponses(client, rows, caller, Boolean(query.verifiedOnly));

  if (query.sortBy === 'best') {
    responses = responses.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  }
  responses = responses.slice(0, limit);

  const nextCursor = offset + limit < total ? String(offset + limit) : null;

  return { data: responses, nextCursor, total };
}

export async function getRecommendations(accessToken: string, callerId: string, limit: number): Promise<MatchProfileResponse[]> {
  const client = getUserClient(accessToken);

  const caller = await matchingRepo.getOwnProfileSummary(client, callerId);
  if (!caller) {
    throw new ValidationError('Complete your profile before browsing matches');
  }

  const excludeUserIds = [callerId, ...(await matchingRepo.listAcceptedPartnerIds(client, callerId))];

  const { rows } = await matchingRepo.queryCandidates(client, {
    excludeUserIds,
    gender: opposite(caller.gender),
    sortBy: 'best',
    limit,
    offset: 0,
  });

  const responses = await buildResponses(client, rows, caller, false);
  return responses.sort((a, b) => b.compatibilityScore - a.compatibilityScore).slice(0, limit);
}

export async function getMatchDetail(accessToken: string, callerId: string, targetUserId: string): Promise<MatchProfileResponse> {
  const client = getUserClient(accessToken);

  const caller = await matchingRepo.getOwnProfileSummary(client, callerId);
  const row = await matchingRepo.findProfileById(client, targetUserId);
  if (!row) {
    // RLS (is_profile_visible_to) already decided this — indistinguishable
    // from "doesn't exist" to the caller, same privacy stance as Profile module.
    throw new NotFoundError('Profile not found');
  }

  const [usersMap, photosMap, verificationMap, entitlementMap] = await Promise.all([
    matchingRepo.fetchUsersByIds(client, [targetUserId]),
    matchingRepo.fetchPrimaryPhotos(client, [targetUserId]),
    findStatusForUsers(client, [targetUserId]),
    getEntitlementForUsers(client, [targetUserId]),
  ]);

  const score = computeHeuristicScore(caller, row);
  const isVerified = verificationMap.get(targetUserId) === 'APPROVED';
  const isPremium = entitlementMap.get(targetUserId) ?? false;
  return toMatchProfileResponse(row, usersMap.get(targetUserId), photosMap.get(targetUserId) ?? [], score, isVerified, isPremium);
}
