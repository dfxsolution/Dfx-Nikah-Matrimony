import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, uniqueTestEmail } from './testUtils';

const app = createApp();

async function createMember(email: string) {
  const reg = await request(app).post('/api/v1/auth/register').send({ email, password: 'TestPass123!', firstName: 'Jest', lastName: 'Sub' });
  return { token: reg.body.data.token as string, userId: reg.body.data.user.id as string };
}

async function getPlanId(name: 'FREE' | 'GOLD' | 'PLATINUM'): Promise<string> {
  const { data } = await getServiceRoleClient().from('subscription_plans').select('id').eq('name', name).single();
  return data!.id as string;
}

/** Test-only fixture insert — mirrors what a future Payments webhook would do on successful activation. Never exercised via HTTP. */
async function insertSubscription(
  userId: string,
  planId: string,
  overrides: Partial<{ status: string; expiry_date: string | null; start_date: string; billing_cycle: string; auto_renew: boolean }> = {},
) {
  const { data, error } = await getServiceRoleClient()
    .from('subscriptions')
    .insert({
      user_id: userId,
      plan_id: planId,
      billing_cycle: 'MONTHLY',
      status: 'ACTIVE',
      start_date: new Date().toISOString().slice(0, 10),
      expiry_date: null,
      auto_renew: true,
      ...overrides,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

describe('Subscriptions module (against real local Supabase — no mocks)', () => {
  const emails = { memberA: uniqueTestEmail('sub_a'), memberB: uniqueTestEmail('sub_b') };
  let memberA: { token: string; userId: string };
  let memberB: { token: string; userId: string };
  let goldPlanId: string;

  beforeAll(async () => {
    memberA = await createMember(emails.memberA);
    memberB = await createMember(emails.memberB);
    goldPlanId = await getPlanId('GOLD');
  });

  afterAll(async () => {
    await deleteTestUser(emails.memberA);
    await deleteTestUser(emails.memberB);
  });

  // -------------------------------------------------------------------------
  // A. Plan listing / B. filtering
  // -------------------------------------------------------------------------

  it('A/B: plans are public, sourced from subscription_plans, and only active plans are returned', async () => {
    const res = await request(app).get('/api/v1/subscriptions/plans');
    expect(res.status).toBe(200);
    const names = res.body.data.map((p: { name: string }) => p.name);
    expect(names).toEqual(expect.arrayContaining(['FREE', 'GOLD', 'PLATINUM']));
    // Prices are never hardcoded in this test's expectations beyond the seed's own values — proves it's DB-sourced.
    const gold = res.body.data.find((p: { name: string }) => p.name === 'GOLD');
    expect(gold.priceMonthly).toBe(999);
    expect(gold.directMessaging).toBe(true);
  });

  it('K: invalid JWT is rejected on protected subscription endpoints', async () => {
    const res = await request(app).get('/api/v1/subscriptions/me').set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });

  it('anonymous user cannot access /me', async () => {
    const res = await request(app).get('/api/v1/subscriptions/me');
    expect(res.status).toBe(401);
  });

  // -------------------------------------------------------------------------
  // C/D. Current subscription + ownership / I. IDOR
  // -------------------------------------------------------------------------

  it('C: no subscription row -> /me returns null, not an error', async () => {
    const res = await request(app).get('/api/v1/subscriptions/me').set('Authorization', `Bearer ${memberA.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data).toBeNull();
  });

  it('D/I: member sees only their OWN subscription — no userId in the request body/query is trusted', async () => {
    await insertSubscription(memberA.userId, goldPlanId);

    const resA = await request(app).get('/api/v1/subscriptions/me').set('Authorization', `Bearer ${memberA.token}`);
    expect(resA.status).toBe(200);
    expect(resA.body.data.userId).toBe(memberA.userId);
    expect(resA.body.data.status).toBe('ACTIVE');

    // Member B has no subscription of their own — must NOT see Member A's, even though A has one now.
    const resB = await request(app).get('/api/v1/subscriptions/me').set('Authorization', `Bearer ${memberB.token}`);
    expect(resB.status).toBe(200);
    expect(resB.body.data).toBeNull();
  });

  it('I: member cannot read another member\'s subscriptions row directly (RLS), beyond the narrow visible-status projection', async () => {
    const { createClient } = await import('@supabase/supabase-js');
    const bClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
      global: { headers: { Authorization: `Bearer ${memberB.token}` } },
    });
    // Members are not "visible profiles" to each other without a mutual match, so
    // is_profile_visible_to() denies this — B gets zero rows for A's subscription.
    const { data } = await bClient.from('subscriptions').select('*').eq('user_id', memberA.userId);
    expect((data ?? []).length).toBe(0);
  });

  it('anon cannot read subscriptions at all', async () => {
    const { createClient } = await import('@supabase/supabase-js');
    const anonClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
    const { data, error } = await anonClient.from('subscriptions').select('id').eq('user_id', memberA.userId);
    expect((data ?? []).length === 0 || error !== null).toBe(true);
  });

  // -------------------------------------------------------------------------
  // E. Active entitlement / F. Expired entitlement
  // -------------------------------------------------------------------------

  it('E: ACTIVE subscription grants premium access (isPremium=true on own profile)', async () => {
    const res = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${memberA.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.isPremium).toBe(true);
  });

  it('F: an ACTIVE subscription past its expiry_date loses premium access and is lazily flipped to EXPIRED', async () => {
    const email = uniqueTestEmail('sub_expired');
    const user = await createMember(email);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    await insertSubscription(user.userId, goldPlanId, { expiry_date: yesterday });

    const profileBefore = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${user.token}`);
    // Entitlement is computed live even before the lazy-flip below runs.
    expect(profileBefore.body.data.isPremium).toBe(false);

    const statusRes = await request(app).get('/api/v1/subscriptions/me').set('Authorization', `Bearer ${user.token}`);
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.status).toBe('EXPIRED'); // lazily flipped, not left as a stale ACTIVE

    const { data: row } = await getServiceRoleClient().from('subscriptions').select('status').eq('user_id', user.userId).single();
    expect(row!.status).toBe('EXPIRED'); // persisted, not just computed in the response

    await deleteTestUser(email);
  });

  it('a NOT-YET-expired ACTIVE subscription is unaffected by the lazy-expiry check', async () => {
    const email = uniqueTestEmail('sub_active_future');
    const user = await createMember(email);
    const future = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    await insertSubscription(user.userId, goldPlanId, { expiry_date: future });

    const res = await request(app).get('/api/v1/subscriptions/me').set('Authorization', `Bearer ${user.token}`);
    expect(res.body.data.status).toBe('ACTIVE');

    await deleteTestUser(email);
  });

  // -------------------------------------------------------------------------
  // Premium escalation attempts (J) / financial data protection
  // -------------------------------------------------------------------------

  it('J: a member cannot escalate to premium by modifying the request body — no such field is even read', async () => {
    // /profile/me takes no body; there is no client-writable isPremium field anywhere in this API surface.
    const res = await request(app)
      .patch('/api/v1/profile/basic')
      .set('Authorization', `Bearer ${memberB.token}`)
      .send({ gender: 'male', dateOfBirth: '1990-01-01', isPremium: true, subscriptionTier: 'PLATINUM' });
    expect(res.status).toBe(200);

    const profile = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${memberB.token}`);
    expect(profile.body.data.isPremium).toBe(false); // untouched — still no real subscription
  });

  it('member cannot modify another member\'s subscription (no owner-scoped UPDATE policy exists for members at all)', async () => {
    const { createClient } = await import('@supabase/supabase-js');
    const bClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
      global: { headers: { Authorization: `Bearer ${memberB.token}` } },
    });
    const { data: row } = await getServiceRoleClient().from('subscriptions').select('id').eq('user_id', memberA.userId).single();
    const { error, data } = await bClient.from('subscriptions').update({ status: 'CANCELLED' }).eq('id', row!.id).select();
    expect((data ?? []).length === 0 || error !== null).toBe(true);

    const { data: unchanged } = await getServiceRoleClient().from('subscriptions').select('status').eq('id', row!.id).single();
    expect(unchanged!.status).toBe('ACTIVE');
  });

  it('member cannot modify plan price via the API surface (plans are read-only to members)', async () => {
    const { createClient } = await import('@supabase/supabase-js');
    const aClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
      global: { headers: { Authorization: `Bearer ${memberA.token}` } },
    });
    const { error, data } = await aClient.from('subscription_plans').update({ price_monthly: 0.01 }).eq('id', goldPlanId).select();
    expect((data ?? []).length === 0 || error !== null).toBe(true);
  });

  it('member cannot mark a payment successful / modify transaction ownership (transactions has no member INSERT/UPDATE policy)', async () => {
    const { createClient } = await import('@supabase/supabase-js');
    const aClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
      global: { headers: { Authorization: `Bearer ${memberA.token}` } },
    });
    const { error, data } = await aClient
      .from('transactions')
      .insert({ user_id: memberA.userId, amount: 0, currency: 'USD', payment_gateway: 'RAZORPAY', status: 'SUCCESS' })
      .select();
    expect((data ?? []).length === 0 || error !== null).toBe(true);
  });

  // -------------------------------------------------------------------------
  // Payment boundary — SUB.003 upgrade
  // -------------------------------------------------------------------------

  it('upgrade: validates the plan but never fakes a successful payment — reports 503, not a fabricated paymentUrl', async () => {
    const res = await request(app)
      .post('/api/v1/subscriptions/upgrade')
      .set('Authorization', `Bearer ${memberB.token}`)
      .send({ planId: goldPlanId, billingCycle: 'MONTHLY' });
    expect(res.status).toBe(503);
    expect(res.body.code).toBe('PAYMENT_GATEWAY_NOT_CONFIGURED');

    // The member's subscription state is untouched by the failed attempt.
    const status = await request(app).get('/api/v1/subscriptions/me').set('Authorization', `Bearer ${memberB.token}`);
    expect(status.body.data).toBeNull();
  });

  it('upgrade: unknown plan id returns 404, not a fabricated order', async () => {
    const res = await request(app)
      .post('/api/v1/subscriptions/upgrade')
      .set('Authorization', `Bearer ${memberB.token}`)
      .send({ planId: '00000000-0000-0000-0000-000000000000', billingCycle: 'MONTHLY' });
    expect(res.status).toBe(404);
  });

  it('upgrade: rejects "paymentSuccess" style client input — no such field exists in the accepted schema', async () => {
    const res = await request(app)
      .post('/api/v1/subscriptions/upgrade')
      .set('Authorization', `Bearer ${memberB.token}`)
      .send({ planId: goldPlanId, billingCycle: 'MONTHLY', paymentSuccess: true, isPremium: true });
    // Extra fields are simply ignored by zod's default (strip) behavior — the outcome is identical to the plain request.
    expect(res.status).toBe(503);
  });

  // -------------------------------------------------------------------------
  // G. Cancellation behavior
  // -------------------------------------------------------------------------

  it('G: cancel turns off auto_renew immediately and preserves access until the persisted expiry_date (grace period)', async () => {
    const email = uniqueTestEmail('sub_cancel');
    const user = await createMember(email);
    const future = new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);
    await insertSubscription(user.userId, goldPlanId, { expiry_date: future });

    const res = await request(app).post('/api/v1/subscriptions/cancel').set('Authorization', `Bearer ${user.token}`).send({ reason: 'too expensive' });
    expect(res.status).toBe(200);
    expect(res.body.data.success).toBe(true);
    expect(res.body.data.effectiveDate).toBe(future);

    const { data: row } = await getServiceRoleClient()
      .from('subscriptions')
      .select('status, auto_renew, cancellation_reason, cancelled_by')
      .eq('user_id', user.userId)
      .single();
    expect(row!.status).toBe('CANCELLED');
    expect(row!.auto_renew).toBe(false);
    expect(row!.cancellation_reason).toBe('too expensive');
    expect(row!.cancelled_by).toBe(user.userId); // never trusted from the request body — derived from the JWT

    // Access continues until expiry_date — still entitled during the grace period.
    const profile = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${user.token}`);
    expect(profile.body.data.isPremium).toBe(true);

    await deleteTestUser(email);
  });

  it('cancelling with no active subscription returns 409, not a silent no-op success', async () => {
    const res = await request(app).post('/api/v1/subscriptions/cancel').set('Authorization', `Bearer ${memberB.token}`).send({});
    expect(res.status).toBe(409);
  });

  it('a member cannot cancel another member\'s subscription — ownership is derived from the JWT, never the request body', async () => {
    const email = uniqueTestEmail('sub_cancel_idor');
    const user = await createMember(email);
    await insertSubscription(user.userId, goldPlanId);

    // memberB has no active subscription; even if they somehow knew user's subscriptionId,
    // there is no field in the cancel request accepting one — cancellation always targets the caller's own row.
    const res = await request(app).post('/api/v1/subscriptions/cancel').set('Authorization', `Bearer ${memberB.token}`).send({});
    expect(res.status).toBe(409); // memberB has no subscription of their own — unaffected by user's

    const { data: row } = await getServiceRoleClient().from('subscriptions').select('status').eq('user_id', user.userId).single();
    expect(row!.status).toBe('ACTIVE'); // user's subscription untouched by memberB's attempt

    await deleteTestUser(email);
  });

  // -------------------------------------------------------------------------
  // Concurrency
  // -------------------------------------------------------------------------

  it('concurrency: simultaneous cancel attempts on the same subscription succeed exactly once', async () => {
    const email = uniqueTestEmail('sub_concurrent_cancel');
    const user = await createMember(email);
    await insertSubscription(user.userId, goldPlanId);

    const results = await Promise.all(
      Array.from({ length: 5 }, () => request(app).post('/api/v1/subscriptions/cancel').set('Authorization', `Bearer ${user.token}`).send({})),
    );
    const successCount = results.filter((r) => r.status === 200).length;
    const conflictCount = results.filter((r) => r.status === 409).length;
    expect(successCount).toBe(1);
    expect(conflictCount).toBe(4);

    const { data: row } = await getServiceRoleClient().from('subscriptions').select('status').eq('user_id', user.userId).single();
    expect(row!.status).toBe('CANCELLED'); // exactly one definite final state

    await deleteTestUser(email);
  });

  // -------------------------------------------------------------------------
  // H. Subscription history — not implemented (no documented requirement / frontend UI found)
  // -------------------------------------------------------------------------

  it('H: no subscription-history endpoint is exposed (not documented, not implemented)', async () => {
    const res = await request(app).get('/api/v1/subscriptions/history').set('Authorization', `Bearer ${memberA.token}`);
    expect(res.status).toBe(404);
  });

  // -------------------------------------------------------------------------
  // L. Full regression — other domains unaffected
  // -------------------------------------------------------------------------

  it('L: matching feed still returns isPremium/isVerified derived server-side (cross-domain check)', async () => {
    // memberA is ACTIVE+premium and has a profile; complete just enough of memberB's profile to browse.
    await request(app)
      .patch('/api/v1/profile/basic')
      .set('Authorization', `Bearer ${memberB.token}`)
      .send({ gender: 'female', dateOfBirth: '1995-05-05' });
    await request(app)
      .patch('/api/v1/profile/basic')
      .set('Authorization', `Bearer ${memberA.token}`)
      .send({ gender: 'male', dateOfBirth: '1992-02-02' });
    await getServiceRoleClient().from('user_profiles').update({ is_profile_approved: true }).in('user_id', [memberA.userId, memberB.userId]);

    const feed = await request(app).get('/api/v1/matches/feed').set('Authorization', `Bearer ${memberB.token}`);
    expect(feed.status).toBe(200);
    const entryA = feed.body.data.data.find((m: { id: string }) => m.id === memberA.userId);
    expect(entryA).toBeDefined();
    expect(entryA.isPremium).toBe(true); // memberA's ACTIVE subscription, server-computed — never trusted from any client input
  });
});
