import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, uniqueTestEmail } from './testUtils';

const app = createApp();

async function createApprovedMember(email: string, gender: 'male' | 'female', dob: string, sect?: string, practice?: string) {
  const reg = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'TestPass123!', firstName: 'Jest', lastName: 'Match' });
  const token = reg.body.data.token as string;
  const userId = reg.body.data.user.id as string;

  await request(app).patch('/api/v1/profile/basic').set('Authorization', `Bearer ${token}`).send({
    gender,
    dateOfBirth: dob,
    maritalStatus: 'never_married',
  });
  if (sect || practice) {
    await request(app)
      .patch('/api/v1/profile/islamic')
      .set('Authorization', `Bearer ${token}`)
      .send({ sect, prayerFrequency: 'always', religiousPractice: practice });
  }

  await getServiceRoleClient().from('user_profiles').update({ is_profile_approved: true }).eq('user_id', userId);

  return { token, userId };
}

describe('Matching module (against real local Supabase — no mocks)', () => {
  const emails = {
    m1: uniqueTestEmail('match_m1'),
    f1: uniqueTestEmail('match_f1'),
    f2: uniqueTestEmail('match_f2'),
  };
  let m1: { token: string; userId: string };
  let f1: { token: string; userId: string };
  let f2: { token: string; userId: string };

  beforeAll(async () => {
    m1 = await createApprovedMember(emails.m1, 'male', '1993-01-01', 'sunni', 'practicing');
    f1 = await createApprovedMember(emails.f1, 'female', '1995-01-01', 'sunni', 'practicing');
    f2 = await createApprovedMember(emails.f2, 'female', '1996-01-01', 'shia', 'moderately_practicing');
  });

  afterAll(async () => {
    await Promise.all(Object.values(emails).map((e) => deleteTestUser(e)));
  });

  it('unauthenticated request: feed requires a bearer token', async () => {
    const res = await request(app).get('/api/v1/matches/feed');
    expect(res.status).toBe(401);
  });

  it('authenticated request: feed returns only opposite-gender approved profiles, excluding self', async () => {
    const res = await request(app).get('/api/v1/matches/feed').set('Authorization', `Bearer ${m1.token}`);
    expect(res.status).toBe(200);
    const ids = res.body.data.data.map((p: { id: string }) => p.id);
    expect(ids).toContain(f1.userId);
    expect(ids).toContain(f2.userId);
    expect(ids).not.toContain(m1.userId);
  });

  it('filtering: sect filter narrows results to the matching sect only', async () => {
    const res = await request(app).get('/api/v1/matches/feed?sect=shia').set('Authorization', `Bearer ${m1.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.data.every((p: { sect: string }) => p.sect === 'shia')).toBe(true);
  });

  it('pagination: limit=1 returns exactly one item with a valid nextCursor', async () => {
    const res = await request(app).get('/api/v1/matches/feed?limit=1').set('Authorization', `Bearer ${m1.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.data.length).toBe(1);
    expect(res.body.data.total).toBeGreaterThanOrEqual(2);
    expect(res.body.data.nextCursor).not.toBeNull();
  });

  it('the placeholder heuristic ranks a same-sect/same-practice candidate above a different one when sortBy=best', async () => {
    const res = await request(app).get('/api/v1/matches/feed?sortBy=best').set('Authorization', `Bearer ${m1.token}`);
    const scores: Record<string, number> = {};
    for (const p of res.body.data.data) scores[p.id] = p.compatibilityScore;
    expect(scores[f1.userId]).toBeGreaterThan(scores[f2.userId]);
  });

  it('GET /matches/{id} returns the detail view for a visible profile', async () => {
    const res = await request(app).get(`/api/v1/matches/${f1.userId}`).set('Authorization', `Bearer ${m1.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(f1.userId);
  });

  it('GET /matches/{id} 404s for a nonexistent id (no existence leak)', async () => {
    const res = await request(app)
      .get('/api/v1/matches/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${m1.token}`);
    expect(res.status).toBe(404);
  });

  it('cross-user isolation: matches_only profile is invisible until an ACCEPTED interest exists, then becomes visible', async () => {
    await getServiceRoleClient().from('user_profiles').update({ profile_visibility: 'matches_only' }).eq('user_id', f2.userId);

    const before = await request(app).get(`/api/v1/matches/${f2.userId}`).set('Authorization', `Bearer ${m1.token}`);
    expect(before.status).toBe(404);

    await getServiceRoleClient().from('interests').insert({ from_user_id: m1.userId, to_user_id: f2.userId, status: 'ACCEPTED' });

    const after = await request(app).get(`/api/v1/matches/${f2.userId}`).set('Authorization', `Bearer ${m1.token}`);
    expect(after.status).toBe(200);
  });

  it('already-matched users are excluded from the discovery feed', async () => {
    // f2 is now ACCEPTED with m1 (previous test) — should no longer appear in m1's feed
    const res = await request(app).get('/api/v1/matches/feed').set('Authorization', `Bearer ${m1.token}`);
    const ids = res.body.data.data.map((p: { id: string }) => p.id);
    expect(ids).not.toContain(f2.userId);
  });

  it('recommendations endpoint returns ranked profiles', async () => {
    const res = await request(app).get('/api/v1/matches/recommendations?limit=5').set('Authorization', `Bearer ${f1.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('feed requires a completed basic profile', async () => {
    const email = uniqueTestEmail('match_incomplete');
    const reg = await request(app).post('/api/v1/auth/register').send({ email, password: 'TestPass123!', firstName: 'X', lastName: 'Y' });
    const res = await request(app).get('/api/v1/matches/feed').set('Authorization', `Bearer ${reg.body.data.token}`);
    expect(res.status).toBe(400);
    await deleteTestUser(email);
  });
});
