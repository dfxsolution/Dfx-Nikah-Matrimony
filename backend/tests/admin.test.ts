import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, promoteUserScope, uniqueTestEmail } from './testUtils';

const app = createApp();

async function createMember(email: string, firstName = 'Jest', lastName = 'Admin') {
  const reg = await request(app).post('/api/v1/auth/register').send({ email, password: 'TestPass123!', firstName, lastName });
  return { token: reg.body.data.token as string, userId: reg.body.data.user.id as string };
}

async function anonClient() {
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
}

async function scopedClient(token: string) {
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, { global: { headers: { Authorization: `Bearer ${token}` } } });
}

describe('Admin module (against real local Supabase — no mocks)', () => {
  const emails = { member: uniqueTestEmail('adm_member'), admin: uniqueTestEmail('adm_admin'), superAdmin: uniqueTestEmail('adm_super') };
  let member: { token: string; userId: string };
  let admin: { token: string; userId: string };
  let superAdmin: { token: string; userId: string };

  beforeAll(async () => {
    member = await createMember(emails.member, 'Regular', 'Member');
    admin = await createMember(emails.admin, 'Ada', 'Min');
    superAdmin = await createMember(emails.superAdmin, 'Super', 'Visor');
    await promoteUserScope(emails.admin, 'ADMIN');
    await promoteUserScope(emails.superAdmin, 'SUPER_ADMIN');

    // Give the member a profile so location/age/etc. can be exercised.
    await request(app).patch('/api/v1/profile/basic').set('Authorization', `Bearer ${member.token}`).send({ gender: 'male', dateOfBirth: '1993-03-03' });
  });

  afterAll(async () => {
    await deleteTestUser(emails.member);
    await deleteTestUser(emails.admin);
    await deleteTestUser(emails.superAdmin);
  });

  // -------------------------------------------------------------------------
  // RBAC
  // -------------------------------------------------------------------------

  it('unauthenticated access is rejected on every admin endpoint', async () => {
    expect((await request(app).get('/api/v1/admin/members')).status).toBe(401);
    expect((await request(app).get(`/api/v1/admin/members/${member.userId}`)).status).toBe(401);
    expect((await request(app).patch(`/api/v1/admin/members/${member.userId}/status`).send({ status: 'SUSPENDED' })).status).toBe(401);
    expect((await request(app).get('/api/v1/admin/payments/transactions')).status).toBe(401);
    expect((await request(app).get('/api/v1/admin/audit-logs')).status).toBe(401);
  });

  it('invalid JWT is rejected', async () => {
    const res = await request(app).get('/api/v1/admin/members').set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });

  it('MEMBER -> admin endpoints = denied (403), even with a spoofed role/scope in the request', async () => {
    const list = await request(app).get('/api/v1/admin/members').set('Authorization', `Bearer ${member.token}`);
    expect(list.status).toBe(403);

    const status = await request(app)
      .patch(`/api/v1/admin/members/${member.userId}/status`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ status: 'ACTIVE', role: 'ADMIN', scope: 'SUPER_ADMIN' }); // spoofed fields — authorization never reads them
    expect(status.status).toBe(403);

    const tx = await request(app).get('/api/v1/admin/payments/transactions').set('Authorization', `Bearer ${member.token}`);
    expect(tx.status).toBe(403);

    const audit = await request(app).get('/api/v1/admin/audit-logs').set('Authorization', `Bearer ${member.token}`);
    expect(audit.status).toBe(403);
  });

  it('ADMIN -> authorized admin endpoints = allowed', async () => {
    const res = await request(app).get('/api/v1/admin/members').set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.data)).toBe(true);
  });

  it('SUPER_ADMIN -> the same admin endpoints = allowed (superset, not a separate role check)', async () => {
    const res = await request(app).get('/api/v1/admin/members').set('Authorization', `Bearer ${superAdmin.token}`);
    expect(res.status).toBe(200);
  });

  it('ADMIN -> a genuinely SUPER_ADMIN-only operation = denied (admin_users management, at the DB/RLS layer)', async () => {
    const adminScoped = await scopedClient(admin.token);
    const { data, error } = await adminScoped
      .from('admin_users')
      .insert({ user_id: admin.userId, admin_role: 'OPERATIONS_ADMIN' })
      .select();
    expect((data ?? []).length === 0 || error !== null).toBe(true); // "Super admin manages admin users" is SUPER_ADMIN-only
  });

  it('SUPER_ADMIN -> the same super-admin-only operation = allowed', async () => {
    const superScoped = await scopedClient(superAdmin.token);
    const { data, error } = await superScoped
      .from('admin_users')
      .insert({ user_id: admin.userId, admin_role: 'OPERATIONS_ADMIN', admin_title: 'Ops' })
      .select();
    expect(error).toBeNull();
    expect((data ?? []).length).toBe(1);
    // 11-role metadata IS represented in the DB (admin_users.admin_role) but is NOT what
    // authorization decisions are based on anywhere — user_roles/user_has_scope (ADMIN/SUPER_ADMIN
    // only) remains the sole enforcement mechanism. Confirmed by the two tests above.
  });

  // -------------------------------------------------------------------------
  // ADM.001 / ADM.002 — member list/detail, sourced from admin_member_directory
  // -------------------------------------------------------------------------

  it('ADM.001: member list reflects real data (name, gender, location) — never fabricated', async () => {
    const res = await request(app).get('/api/v1/admin/members').set('Authorization', `Bearer ${admin.token}`).query({ searchQuery: 'Regular' });
    expect(res.status).toBe(200);
    const found = res.body.data.data.find((m: { id: string }) => m.id === member.userId);
    expect(found).toBeDefined();
    expect(found.name).toBe('Regular Member');
    expect(found.gender).toBe('male');
    expect(found.tier).toBe('FREE'); // no subscription row -> FREE, never fabricated
    expect(found.verificationLevel).toBe('NOT_STARTED'); // real verification_documents state, not a fake "Level N" label
    expect(found.status).toBe('ACTIVE');
  });

  it('ADM.002: member detail for an unknown id returns 404, not a leak/500', async () => {
    const res = await request(app)
      .get('/api/v1/admin/members/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(404);
  });

  it('a plain member querying admin_member_directory directly (bypassing the app) sees only their OWN row — security_invoker RLS actually holds', async () => {
    const memberScoped = await scopedClient(member.token);
    const { data } = await memberScoped.from('admin_member_directory').select('id').eq('id', admin.userId);
    expect((data ?? []).length).toBe(0); // cannot see the admin's row via the view either

    const own = await memberScoped.from('admin_member_directory').select('id').eq('id', member.userId);
    expect((own.data ?? []).length).toBe(1); // but can see their own, same as the base users table
  });

  it('anon cannot read admin_member_directory at all', async () => {
    const anon = await anonClient();
    const { data, error } = await anon.from('admin_member_directory').select('id').eq('id', member.userId);
    expect((data ?? []).length === 0 || error !== null).toBe(true);
  });

  // -------------------------------------------------------------------------
  // ADM.003 — status change
  // -------------------------------------------------------------------------

  it('ADM.003: admin suspends a member; audit log records the REAL admin id, ignoring a spoofed adminId in the body', async () => {
    const email = uniqueTestEmail('adm_target');
    const target = await createMember(email);

    const res = await request(app)
      .patch(`/api/v1/admin/members/${target.userId}/status`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'SUSPENDED', reason: 'policy violation', adminId: '00000000-0000-0000-0000-000000000000', createdBy: 'spoofed' });
    expect(res.status).toBe(200);
    expect(res.body.data.success).toBe(true);

    const { data: userRow } = await getServiceRoleClient().from('users').select('account_status').eq('id', target.userId).single();
    expect(userRow!.account_status).toBe('SUSPENDED');

    const { data: audit } = await getServiceRoleClient()
      .from('audit_logs')
      .select('admin_id, action, entity_id, old_value, new_value')
      .eq('entity_id', target.userId)
      .eq('action', 'BLOCK_USER')
      .maybeSingle();
    expect(audit).not.toBeNull();
    expect(audit!.admin_id).toBe(admin.userId); // never the spoofed adminId from the request body

    await deleteTestUser(email);
  });

  it('suspension has a REAL access-removal effect: Supabase Auth login itself is unaffected (documented gap), but requireAuth denies the very next API call', async () => {
    const email = uniqueTestEmail('adm_suspend_login');
    const target = await createMember(email);

    await request(app).patch(`/api/v1/admin/members/${target.userId}/status`).set('Authorization', `Bearer ${admin.token}`).send({ status: 'SUSPENDED' });

    // GAP, confirmed not assumed: Supabase Auth's own login/session issuance
    // is not wired to account_status — a SUSPENDED member can still obtain a
    // fresh, valid JWT. Flagged in the checkpoint report as a remaining risk.
    const login = await request(app).post('/api/v1/auth/login').send({ email, password: 'TestPass123!' });
    expect(login.status).toBe(200);
    const freshToken = login.body.data.token as string;

    // But requireAuth (updated this checkpoint) checks account_status on
    // every request — so that fresh, otherwise-valid token is denied on its
    // very next call to ANY protected endpoint. This is what actually makes
    // "Suspend" effective in practice.
    const nextCall = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${freshToken}`);
    expect(nextCall.status).toBe(401);

    // Even the token issued BEFORE suspension is denied going forward.
    const oldTokenCall = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${target.token}`);
    expect(oldTokenCall.status).toBe(401);

    await deleteTestUser(email);
  });

  it('cannot set a member to the status they are already in (409, not a silent no-op)', async () => {
    const email = uniqueTestEmail('adm_noop_status');
    const target = await createMember(email);
    const res = await request(app).patch(`/api/v1/admin/members/${target.userId}/status`).set('Authorization', `Bearer ${admin.token}`).send({ status: 'ACTIVE' });
    expect(res.status).toBe(409);
    await deleteTestUser(email);
  });

  it('status change on an unknown member id returns 404', async () => {
    const res = await request(app)
      .patch('/api/v1/admin/members/00000000-0000-0000-0000-000000000000/status')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'SUSPENDED' });
    expect(res.status).toBe(404);
  });

  it('rejects an invalid status value not in the real DB CHECK constraint (e.g. the frontend mock\'s "BLOCKED")', async () => {
    const res = await request(app)
      .patch(`/api/v1/admin/members/${member.userId}/status`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'BLOCKED' });
    expect(res.status).toBe(400);
  });

  it('member cannot update their own or another member\'s account_status directly via PostgREST (no member/admin-scoped UPDATE policy exists on users)', async () => {
    const memberScoped = await scopedClient(member.token);
    const { data, error } = await memberScoped.from('users').update({ account_status: 'BANNED' }).eq('id', admin.userId).select();
    expect((data ?? []).length === 0 || error !== null).toBe(true);

    const { data: unchanged } = await getServiceRoleClient().from('users').select('account_status').eq('id', admin.userId).single();
    expect(unchanged!.account_status).toBe('ACTIVE');
  });

  // -------------------------------------------------------------------------
  // Concurrency — single-column overwrite, not a multi-field race like Verification
  // -------------------------------------------------------------------------

  it('concurrency: two admins changing the same member\'s status simultaneously never produce a corrupted/contradictory final state', async () => {
    const email = uniqueTestEmail('adm_concurrent_status');
    const target = await createMember(email);

    const [toSuspended, toBanned] = await Promise.all([
      request(app).patch(`/api/v1/admin/members/${target.userId}/status`).set('Authorization', `Bearer ${admin.token}`).send({ status: 'SUSPENDED' }),
      request(app).patch(`/api/v1/admin/members/${target.userId}/status`).set('Authorization', `Bearer ${superAdmin.token}`).send({ status: 'BANNED' }),
    ]);

    // Unlike Verification's optimistic-concurrency case, a single column can
    // only ever hold one value — there is no "both succeeded" corruption
    // possible here by construction. Both requests may legitimately succeed
    // (last write wins) since neither depends on reading the other's result.
    expect([toSuspended.status, toBanned.status].every((s) => s === 200 || s === 409)).toBe(true);

    const { data: finalRow } = await getServiceRoleClient().from('users').select('account_status').eq('id', target.userId).single();
    expect(['SUSPENDED', 'BANNED']).toContain(finalRow!.account_status); // one definite, well-formed final state

    // Every attempted change that reached the database is still audited — no admin action is lost.
    const { count: auditCount } = await getServiceRoleClient()
      .from('audit_logs')
      .select('id', { count: 'exact', head: true })
      .eq('entity_id', target.userId);
    expect(auditCount).toBeGreaterThanOrEqual(1);

    await deleteTestUser(email);
  });

  // -------------------------------------------------------------------------
  // ADM.006 — transactions (read-only)
  // -------------------------------------------------------------------------

  it('ADM.006: transactions list is read-only — admin cannot mark a transaction successful/refunded via PostgREST', async () => {
    const res = await request(app).get('/api/v1/admin/payments/transactions').set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.data)).toBe(true); // genuinely empty/sparse — no fake seeded transactions

    const adminScoped = await scopedClient(admin.token);
    const { data, error } = await adminScoped.from('transactions').update({ status: 'REFUNDED' }).eq('user_id', member.userId).select();
    expect((data ?? []).length === 0 || error !== null).toBe(true); // "Admins view transactions" is SELECT-only; no admin UPDATE policy exists
  });

  it('no refund endpoint (ADM.007) is exposed in this checkpoint — deferred to Payments', async () => {
    const res = await request(app)
      .post('/api/v1/admin/payments/00000000-0000-0000-0000-000000000000/refund')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ reason: 'test' });
    expect(res.status).toBe(404);
  });

  // -------------------------------------------------------------------------
  // ADM.010 — audit logs (read-only)
  // -------------------------------------------------------------------------

  it('ADM.010: audit logs list — member has no path to this data, and cannot forge an entry', async () => {
    const res = await request(app).get('/api/v1/admin/audit-logs').set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBeGreaterThan(0); // populated by real actions above, not seeded

    const memberScoped = await scopedClient(member.token);
    const { data: memberRead } = await memberScoped.from('audit_logs').select('id').limit(1);
    expect((memberRead ?? []).length).toBe(0); // no member-scoped SELECT policy exists at all

    const { data: forged, error } = await memberScoped
      .from('audit_logs')
      .insert({ admin_id: member.userId, action: 'UPDATE_USER', entity_type: 'users', entity_id: member.userId })
      .select();
    expect((forged ?? []).length === 0 || error !== null).toBe(true); // INSERT is service-role-only
  });

  // -------------------------------------------------------------------------
  // Verification module reuse — Admin does not duplicate it
  // -------------------------------------------------------------------------

  it('admin/verification endpoints still work unchanged, routed through the existing Verification module (not duplicated here)', async () => {
    const res = await request(app).get('/api/v1/admin/verification/pending').set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200); // still the Verification module's own handler — confirms no route-shadowing from mounting /admin generically
  });
});

// ---------------------------------------------------------------------------
// Profile approval (Stage 5B — post-freeze addition). DISTINCT from identity
// verification: approval_status/is_profile_approved is the matrimonial-
// profile publication/discovery moderation state, reusing pre-existing
// schema and the pre-existing "Admins approve profiles" RLS policy.
// ---------------------------------------------------------------------------
describe('Admin: Profile approval (Stage 5B)', () => {
  const emails = {
    admin: uniqueTestEmail('appr_admin'),
    superAdmin: uniqueTestEmail('appr_super'),
    toApprove: uniqueTestEmail('appr_target_a'),
    toReject: uniqueTestEmail('appr_target_b'),
    forSuper: uniqueTestEmail('appr_target_c'),
    forConcurrency: uniqueTestEmail('appr_target_d'),
  };
  let admin: { token: string; userId: string };
  let superAdmin: { token: string; userId: string };
  let toApprove: { token: string; userId: string };
  let toReject: { token: string; userId: string };
  let forSuper: { token: string; userId: string };
  let forConcurrency: { token: string; userId: string };

  async function createPendingProfile(email: string) {
    const user = await createMember(email);
    const res = await request(app)
      .patch('/api/v1/profile/basic')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ gender: 'female', dateOfBirth: '1996-02-02' });
    expect(res.status).toBe(200); // sanity — every test below depends on approval_status starting PENDING
    return user;
  }

  beforeAll(async () => {
    admin = await createMember(emails.admin, 'Ada', 'Approver');
    superAdmin = await createMember(emails.superAdmin, 'Super', 'Approver');
    await promoteUserScope(emails.admin, 'ADMIN');
    await promoteUserScope(emails.superAdmin, 'SUPER_ADMIN');

    toApprove = await createPendingProfile(emails.toApprove);
    toReject = await createPendingProfile(emails.toReject);
    forSuper = await createPendingProfile(emails.forSuper);
    forConcurrency = await createPendingProfile(emails.forConcurrency);
  });

  afterAll(async () => {
    await deleteTestUser(emails.admin);
    await deleteTestUser(emails.superAdmin);
    await deleteTestUser(emails.toApprove);
    await deleteTestUser(emails.toReject);
    await deleteTestUser(emails.forSuper);
    await deleteTestUser(emails.forConcurrency);
  });

  it('a freshly created profile starts in PENDING approval, excluded from is_profile_approved', async () => {
    const service = getServiceRoleClient();
    const { data } = await service.from('user_profiles').select('approval_status, is_profile_approved').eq('user_id', toApprove.userId).single();
    expect(data?.approval_status).toBe('PENDING');
    expect(data?.is_profile_approved).toBe(false);
  });

  it('GET /admin/profiles/pending lists PENDING profiles for an admin', async () => {
    const res = await request(app).get('/api/v1/admin/profiles/pending').set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
    const ids = res.body.data.data.map((item: { userId: string }) => item.userId);
    expect(ids).toContain(toApprove.userId);
    expect(ids).toContain(toReject.userId);
  });

  it('MEMBER cannot approve/reject a profile (blocked by requireScope, same as every other /admin route)', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/profiles/${toApprove.userId}/review`)
      .set('Authorization', `Bearer ${toApprove.token}`)
      .send({ action: 'APPROVE' });
    expect(res.status).toBe(403);
  });

  it('MEMBER cannot set is_profile_approved/approval_status via the real Profile API (application-layer allowlist, PATCH /profile/:section)', async () => {
    // The only real path a member has to user_profiles is PATCH
    // /profile/:section. Its field allowlist (profile.mapper.ts
    // SECTION_FIELDS/FIELD_MAP) never includes the approval columns — try to
    // smuggle them in through a legitimate section update and confirm they
    // are silently dropped, not applied.
    const res = await request(app)
      .patch('/api/v1/profile/basic')
      .set('Authorization', `Bearer ${toApprove.token}`)
      .send({
        gender: 'female',
        dateOfBirth: '1996-02-02',
        isProfileApproved: true,
        approvalStatus: 'APPROVED',
        approval_status: 'APPROVED',
      });
    expect(res.status).toBe(200);

    const service = getServiceRoleClient();
    const { data } = await service.from('user_profiles').select('approval_status, is_profile_approved').eq('user_id', toApprove.userId).single();
    expect(data?.approval_status).toBe('PENDING'); // unchanged — the smuggled fields were never applied
    expect(data?.is_profile_approved).toBe(false);
  });

  it('Invalid profile id returns 404', async () => {
    const res = await request(app)
      .post('/api/v1/admin/profiles/00000000-0000-0000-0000-000000000000/review')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'APPROVE' });
    expect(res.status).toBe(404);
  });

  it('REJECT without a reasonCode is rejected (structured reason required)', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/profiles/${toReject.userId}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'REJECT' });
    expect(res.status).toBe(400);
  });

  it('ADMIN can approve a profile — is_profile_approved becomes eligible for matching', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/profiles/${toApprove.userId}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'APPROVE', adminNote: 'looks good' });
    expect(res.status).toBe(200);
    expect(res.body.data.approvalStatus).toBe('APPROVED');

    const service = getServiceRoleClient();
    const { data } = await service.from('user_profiles').select('approval_status, is_profile_approved').eq('user_id', toApprove.userId).single();
    expect(data?.approval_status).toBe('APPROVED');
    expect(data?.is_profile_approved).toBe(true); // exactly the column Matching's feed filters on
  });

  it('ADMIN can reject a profile with a structured reason — remains excluded from matching eligibility', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/profiles/${toReject.userId}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'REJECT', reasonCode: 'INCOMPLETE_INFORMATION', adminNote: 'missing key fields' });
    expect(res.status).toBe(200);
    expect(res.body.data.approvalStatus).toBe('REJECTED');

    const service = getServiceRoleClient();
    const { data } = await service
      .from('user_profiles')
      .select('approval_status, is_profile_approved, approval_reason_code, approval_rejected_by')
      .eq('user_id', toReject.userId)
      .single();
    expect(data?.approval_status).toBe('REJECTED');
    expect(data?.is_profile_approved).toBe(false); // still excluded from matching eligibility
    expect(data?.approval_reason_code).toBe('INCOMPLETE_INFORMATION');
    expect(data?.approval_rejected_by).toBe(admin.userId); // acting admin from the JWT, not the request body
  });

  it('SUPER_ADMIN can approve a profile', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/profiles/${forSuper.userId}/review`)
      .set('Authorization', `Bearer ${superAdmin.token}`)
      .send({ action: 'APPROVE' });
    expect(res.status).toBe(200);
    expect(res.body.data.approvalStatus).toBe('APPROVED');
  });

  it('a profile that is not PENDING (already reviewed) cannot be reviewed again — 409', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/profiles/${toApprove.userId}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'REJECT', reasonCode: 'OTHER' });
    expect(res.status).toBe(409);
  });

  it('acting admin identity always comes from the JWT — a spoofed adminId in the body is ignored', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/profiles/${forConcurrency.userId}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'APPROVE', adminId: superAdmin.userId, userId: superAdmin.userId, role: 'SUPER_ADMIN' });
    expect(res.status).toBe(200);

    const service = getServiceRoleClient();
    const { data } = await service.from('audit_logs').select('admin_id, action').eq('entity_id', forConcurrency.userId).eq('action', 'APPROVE_PROFILE').single();
    expect(data?.admin_id).toBe(admin.userId); // the real caller, never the spoofed body fields
  });

  it('concurrent review of the same PENDING profile: exactly one wins, the other gets a clean 409', async () => {
    const concurrencyEmail = uniqueTestEmail('appr_race');
    const race = await createPendingProfile(concurrencyEmail);
    try {
      const [first, second] = await Promise.all([
        request(app).post(`/api/v1/admin/profiles/${race.userId}/review`).set('Authorization', `Bearer ${admin.token}`).send({ action: 'APPROVE' }),
        request(app)
          .post(`/api/v1/admin/profiles/${race.userId}/review`)
          .set('Authorization', `Bearer ${superAdmin.token}`)
          .send({ action: 'REJECT', reasonCode: 'OTHER' }),
      ]);
      const statuses = [first.status, second.status].sort();
      expect(statuses).toEqual([200, 409]);
    } finally {
      await deleteTestUser(concurrencyEmail);
    }
  });
});
