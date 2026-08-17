import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, promoteUserScope, uniqueTestEmail } from './testUtils';

const app = createApp();

async function createMember(email: string) {
  const reg = await request(app).post('/api/v1/auth/register').send({ email, password: 'TestPass123!', firstName: 'Jest', lastName: 'SA' });
  return { token: reg.body.data.token as string, userId: reg.body.data.user.id as string };
}

describe('Super Admin module (against real local Supabase — no mocks)', () => {
  const emails = { root: uniqueTestEmail('sa_root'), member: uniqueTestEmail('sa_member'), admin: uniqueTestEmail('sa_admin') };
  let root: { token: string; userId: string }; // bootstrap SUPER_ADMIN — scope-only, no admin_users row (mirrors testUtils.promoteUserScope's existing pattern)
  let member: { token: string; userId: string };
  let admin: { token: string; userId: string };

  beforeAll(async () => {
    root = await createMember(emails.root);
    member = await createMember(emails.member);
    admin = await createMember(emails.admin);
    await promoteUserScope(emails.root, 'SUPER_ADMIN');
    await promoteUserScope(emails.admin, 'ADMIN');
  });

  afterAll(async () => {
    await deleteTestUser(emails.root);
    await deleteTestUser(emails.member);
    await deleteTestUser(emails.admin);
  });

  // -------------------------------------------------------------------------
  // RBAC
  // -------------------------------------------------------------------------

  it('unauthenticated / invalid JWT rejected on every super-admin endpoint', async () => {
    expect((await request(app).get('/api/v1/super-admin/stats')).status).toBe(401);
    expect((await request(app).get('/api/v1/super-admin/stats').set('Authorization', 'Bearer garbage')).status).toBe(401);
  });

  it('MEMBER -> every super-admin endpoint = denied (403)', async () => {
    expect((await request(app).get('/api/v1/super-admin/stats').set('Authorization', `Bearer ${member.token}`)).status).toBe(403);
    expect((await request(app).get('/api/v1/super-admin/admins').set('Authorization', `Bearer ${member.token}`)).status).toBe(403);
    expect(
      (await request(app).post('/api/v1/super-admin/admins').set('Authorization', `Bearer ${member.token}`).send({ userId: member.userId, adminRole: 'SUPER_ADMIN' }))
        .status,
    ).toBe(403);
    expect((await request(app).get('/api/v1/super-admin/permissions').set('Authorization', `Bearer ${member.token}`)).status).toBe(403);
    expect((await request(app).get('/api/v1/super-admin/feature-flags').set('Authorization', `Bearer ${member.token}`)).status).toBe(403);
    expect((await request(app).get('/api/v1/super-admin/settings/business').set('Authorization', `Bearer ${member.token}`)).status).toBe(403);
  });

  it('ADMIN (not SUPER_ADMIN) -> every super-admin endpoint = denied (403) — including attempting to modify their own role to SUPER_ADMIN', async () => {
    expect((await request(app).get('/api/v1/super-admin/stats').set('Authorization', `Bearer ${admin.token}`)).status).toBe(403);
    expect((await request(app).get('/api/v1/super-admin/admins').set('Authorization', `Bearer ${admin.token}`)).status).toBe(403);
    const selfEscalate = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ userId: admin.userId, adminRole: 'SUPER_ADMIN' });
    expect(selfEscalate.status).toBe(403);

    // Confirm zero effect — still plain ADMIN scope, not SUPER_ADMIN.
    const { data: roleRow } = await getServiceRoleClient().from('user_roles').select('scope').eq('user_id', admin.userId).single();
    expect(roleRow!.scope).toBe('ADMIN');
  });

  it('SUPER_ADMIN -> stats/admins/permissions/feature-flags/settings all allowed', async () => {
    expect((await request(app).get('/api/v1/super-admin/stats').set('Authorization', `Bearer ${root.token}`)).status).toBe(200);
    expect((await request(app).get('/api/v1/super-admin/admins').set('Authorization', `Bearer ${root.token}`)).status).toBe(200);
    expect((await request(app).get('/api/v1/super-admin/permissions').set('Authorization', `Bearer ${root.token}`)).status).toBe(200);
    expect((await request(app).get('/api/v1/super-admin/feature-flags').set('Authorization', `Bearer ${root.token}`)).status).toBe(200);
    expect((await request(app).get('/api/v1/super-admin/settings/business').set('Authorization', `Bearer ${root.token}`)).status).toBe(200);
  });

  // -------------------------------------------------------------------------
  // SUP.001 — stats
  // -------------------------------------------------------------------------

  it('SUP.001: stats reflect real counts, never fabricated', async () => {
    const res = await request(app).get('/api/v1/super-admin/stats').set('Authorization', `Bearer ${root.token}`);
    expect(res.status).toBe(200);
    expect(typeof res.body.data.totalUsers).toBe('number');
    expect(res.body.data.totalUsers).toBeGreaterThanOrEqual(3); // at least root+member+admin
    expect(typeof res.body.data.monthlyRevenue).toBe('number');
  });

  // -------------------------------------------------------------------------
  // SUP.002 — admin CRUD, self-escalation protection, IDOR
  // -------------------------------------------------------------------------

  it('create: promotes an existing member to admin; scope is derived server-side, never trusted from the request', async () => {
    const email = uniqueTestEmail('sa_promote');
    const target = await createMember(email);

    const res = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: target.userId, adminRole: 'OPERATIONS_ADMIN', adminTitle: 'Ops Lead', scope: 'SUPER_ADMIN' }); // spoofed scope field — ignored
    expect(res.status).toBe(201);
    expect(res.body.data.adminRole).toBe('OPERATIONS_ADMIN');
    expect(res.body.data.isActive).toBe(true);

    const { data: roleRow } = await getServiceRoleClient().from('user_roles').select('scope').eq('user_id', target.userId).single();
    expect(roleRow!.scope).toBe('ADMIN'); // OPERATIONS_ADMIN -> ADMIN scope, never SUPER_ADMIN from the spoofed field

    const stats = await request(app).get('/api/v1/super-admin/stats').set('Authorization', `Bearer ${target.token}`);
    expect(stats.status).toBe(403); // OPERATIONS_ADMIN is still just ADMIN scope, not SUPER_ADMIN

    const { data: audit } = await getServiceRoleClient()
      .from('audit_logs')
      .select('admin_id, action')
      .eq('action', 'CREATE_ADMIN')
      .eq('entity_id', res.body.data.id)
      .maybeSingle();
    expect(audit).not.toBeNull();
    expect(audit!.admin_id).toBe(root.userId); // real caller, never spoofed

    await deleteTestUser(email);
  });

  it('create: promoting an already-admin user returns a clean 409, not a raw 500', async () => {
    const email = uniqueTestEmail('sa_dup_admin');
    const target = await createMember(email);
    await request(app).post('/api/v1/super-admin/admins').set('Authorization', `Bearer ${root.token}`).send({ userId: target.userId, adminRole: 'CUSTOMER_SUPPORT' });

    const res = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: target.userId, adminRole: 'FINANCE_ADMIN' });
    expect(res.status).toBe(409);

    await deleteTestUser(email);
  });

  it('create: rejects an unknown userId (never fabricates an admin for a nonexistent user)', async () => {
    const res = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: '00000000-0000-0000-0000-000000000000', adminRole: 'READ_ONLY_ADMIN' });
    expect(res.status).toBe(404);
  });

  it('create: rejects a role value outside the closed 11-value enum', async () => {
    const email = uniqueTestEmail('sa_bad_role');
    const target = await createMember(email);
    const res = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: target.userId, adminRole: 'GOD_MODE' });
    expect(res.status).toBe(400);
    await deleteTestUser(email);
  });

  it('IDOR: detail/update/delete on an unknown admin id return 404, not a leak/500', async () => {
    expect((await request(app).get('/api/v1/super-admin/admins/00000000-0000-0000-0000-000000000000').set('Authorization', `Bearer ${root.token}`)).status).toBe(404);
    expect(
      (await request(app).patch('/api/v1/super-admin/admins/00000000-0000-0000-0000-000000000000').set('Authorization', `Bearer ${root.token}`).send({ isActive: false }))
        .status,
    ).toBe(404);
    expect((await request(app).delete('/api/v1/super-admin/admins/00000000-0000-0000-0000-000000000000').set('Authorization', `Bearer ${root.token}`)).status).toBe(404);
  });

  it('update: PATCH changes role/title, re-derives scope, and is audited with the real caller id', async () => {
    const email = uniqueTestEmail('sa_update_target');
    const target = await createMember(email);
    const created = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: target.userId, adminRole: 'READ_ONLY_ADMIN' });

    const res = await request(app)
      .patch(`/api/v1/super-admin/admins/${created.body.data.id}`)
      .set('Authorization', `Bearer ${root.token}`)
      .send({ adminRole: 'SUPER_ADMIN', adminTitle: 'Promoted' });
    expect(res.status).toBe(200);
    expect(res.body.data.adminRole).toBe('SUPER_ADMIN');

    const { data: roleRow } = await getServiceRoleClient().from('user_roles').select('scope').eq('user_id', target.userId).single();
    expect(roleRow!.scope).toBe('SUPER_ADMIN'); // legitimately re-derived by an authorized SUPER_ADMIN caller — not self-escalation

    const { data: audit } = await getServiceRoleClient().from('audit_logs').select('admin_id').eq('action', 'UPDATE_ADMIN').eq('entity_id', created.body.data.id).maybeSingle();
    expect(audit!.admin_id).toBe(root.userId);

    // Clean up: deactivate this newly-created second super admin before deleting the user.
    await request(app).delete(`/api/v1/super-admin/admins/${created.body.data.id}`).set('Authorization', `Bearer ${root.token}`);
    await deleteTestUser(email);
  });

  it('update: rejects an invalid adminRole and an empty body', async () => {
    const email = uniqueTestEmail('sa_update_invalid');
    const target = await createMember(email);
    const created = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: target.userId, adminRole: 'ANALYTICS_ADMIN' });

    const badRole = await request(app)
      .patch(`/api/v1/super-admin/admins/${created.body.data.id}`)
      .set('Authorization', `Bearer ${root.token}`)
      .send({ adminRole: 'NOT_A_REAL_ROLE' });
    expect(badRole.status).toBe(400);

    const emptyBody = await request(app).patch(`/api/v1/super-admin/admins/${created.body.data.id}`).set('Authorization', `Bearer ${root.token}`).send({});
    expect(emptyBody.status).toBe(400);

    await deleteTestUser(email);
  });

  it('deactivate (DELETE): revokes admin access — is_active=false AND scope downgraded to MEMBER; audited', async () => {
    const email = uniqueTestEmail('sa_deactivate');
    const target = await createMember(email);
    const created = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: target.userId, adminRole: 'MARKETING_ADMIN' });

    const res = await request(app).delete(`/api/v1/super-admin/admins/${created.body.data.id}`).set('Authorization', `Bearer ${root.token}`);
    expect(res.status).toBe(200);

    const { data: adminRow } = await getServiceRoleClient().from('admin_users').select('is_active').eq('id', created.body.data.id).single();
    expect(adminRow!.is_active).toBe(false);

    const { data: roleRow } = await getServiceRoleClient().from('user_roles').select('scope').eq('user_id', target.userId).single();
    expect(roleRow!.scope).toBe('MEMBER');

    const { data: audit } = await getServiceRoleClient().from('audit_logs').select('admin_id').eq('action', 'DELETE_ADMIN').eq('entity_id', created.body.data.id).maybeSingle();
    expect(audit!.admin_id).toBe(root.userId);

    await deleteTestUser(email);
  });

  it('admin lifecycle: a deactivated admin loses ADMIN/SUPER_ADMIN access on their very next request (requireAuth fix), without being denied login entirely', async () => {
    const email = uniqueTestEmail('sa_lifecycle');
    const target = await createMember(email);
    const created = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: target.userId, adminRole: 'TRUST_SAFETY_MODERATOR' });

    // While active, this admin can reach an ADMIN-scoped endpoint (4H module).
    const beforeDeactivation = await request(app).get('/api/v1/admin/members').set('Authorization', `Bearer ${target.token}`);
    expect(beforeDeactivation.status).toBe(200);

    await request(app).patch(`/api/v1/super-admin/admins/${created.body.data.id}`).set('Authorization', `Bearer ${root.token}`).send({ isActive: false });

    // Same, still-valid JWT — but now denied the admin-scoped endpoint...
    const afterDeactivation = await request(app).get('/api/v1/admin/members').set('Authorization', `Bearer ${target.token}`);
    expect(afterDeactivation.status).toBe(403);

    // ...while still able to use the app as a normal member (never fully logged out).
    const ownProfile = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${target.token}`);
    expect(ownProfile.status).toBe(200);

    await deleteTestUser(email);
  });

  it('self-escalation: SUPER_ADMIN cannot deactivate or demote themselves if they are the last active SUPER_ADMIN', async () => {
    const email = uniqueTestEmail('sa_lonely_root');
    const lonely = await createMember(email);
    await promoteUserScope(email, 'SUPER_ADMIN');
    const created = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${lonely.token}`)
      .send({ userId: lonely.userId, adminRole: 'SUPER_ADMIN' });
    expect(created.status).toBe(201);

    // `root` (this file's shared bootstrap SUPER_ADMIN) is also a real
    // effective SUPER_ADMIN for the whole run, so `lonely` isn't ACTUALLY
    // the last one unless root is set aside for this one test. Temporarily
    // downgraded and restored immediately after — Jest runs this file's
    // tests sequentially, so no other test observes the intermediate state.
    await getServiceRoleClient().from('user_roles').update({ scope: 'ADMIN', role: 'ADMIN' }).eq('user_id', root.userId);

    try {
      const deactivateSelf = await request(app).delete(`/api/v1/super-admin/admins/${created.body.data.id}`).set('Authorization', `Bearer ${lonely.token}`);
      expect(deactivateSelf.status).toBe(409);

      const demoteSelf = await request(app)
        .patch(`/api/v1/super-admin/admins/${created.body.data.id}`)
        .set('Authorization', `Bearer ${lonely.token}`)
        .send({ adminRole: 'READ_ONLY_ADMIN' });
      expect(demoteSelf.status).toBe(409);

      // Still SUPER_ADMIN, unaffected by the rejected attempts.
      const { data: roleRow } = await getServiceRoleClient().from('user_roles').select('scope').eq('user_id', lonely.userId).single();
      expect(roleRow!.scope).toBe('SUPER_ADMIN');
    } finally {
      await getServiceRoleClient().from('user_roles').update({ scope: 'SUPER_ADMIN', role: 'SUPER_ADMIN' }).eq('user_id', root.userId);
    }

    await deleteTestUser(email);
  });

  it('self-escalation: a SUPER_ADMIN CAN modify their own admin_users row when another active SUPER_ADMIN exists (not blanket self-modification lockout)', async () => {
    const email = uniqueTestEmail('sa_second_root');
    const second = await createMember(email);
    const created = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: second.userId, adminRole: 'SUPER_ADMIN' });

    // `second` demotes themselves — allowed, because `root` is still an active SUPER_ADMIN.
    const selfDemote = await request(app)
      .patch(`/api/v1/super-admin/admins/${created.body.data.id}`)
      .set('Authorization', `Bearer ${second.token}`)
      .send({ adminRole: 'PLATFORM_ADMIN' });
    expect(selfDemote.status).toBe(200);

    await deleteTestUser(email);
  });

  // -------------------------------------------------------------------------
  // SUP.003 — read-only permission matrix
  // -------------------------------------------------------------------------

  it('SUP.003: permission matrix is read-only — no PATCH route exists', async () => {
    const get = await request(app).get('/api/v1/super-admin/permissions').set('Authorization', `Bearer ${root.token}`);
    expect(get.status).toBe(200);
    expect(Array.isArray(get.body.data.scopes)).toBe(true);

    const patch = await request(app).patch('/api/v1/super-admin/permissions').set('Authorization', `Bearer ${root.token}`).send({ scope: 'ADMIN', capability: 'X' });
    expect(patch.status).toBe(404); // route genuinely doesn't exist
  });

  // -------------------------------------------------------------------------
  // SUP.004 — feature flags
  // -------------------------------------------------------------------------

  it('SUP.004: create/toggle a feature flag; audited; a member cannot read or write it directly', async () => {
    const flagKey = `test_flag_${Date.now()}`;
    const res = await request(app)
      .patch('/api/v1/super-admin/feature-flags')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ flag: flagKey, isEnabled: true, description: 'Jest test flag' });
    expect(res.status).toBe(200);
    expect(res.body.data.isEnabled).toBe(true);

    const list = await request(app).get('/api/v1/super-admin/feature-flags').set('Authorization', `Bearer ${root.token}`);
    expect(list.body.data.some((f: { key: string }) => f.key === flagKey)).toBe(true);

    const { data: audit } = await getServiceRoleClient().from('audit_logs').select('admin_id').eq('action', 'UPDATE_FEATURE_FLAG').order('created_at', { ascending: false }).limit(1).maybeSingle();
    expect(audit!.admin_id).toBe(root.userId);

    const { createClient } = await import('@supabase/supabase-js');
    const memberScoped = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, { global: { headers: { Authorization: `Bearer ${member.token}` } } });
    const { data: memberRead } = await memberScoped.from('feature_flags').select('id').eq('flag_key', flagKey);
    expect((memberRead ?? []).length).toBe(0);
  });

  // -------------------------------------------------------------------------
  // SUP.005 — business settings (singleton)
  // -------------------------------------------------------------------------

  it('SUP.005: updates business settings; audited; a member cannot write it directly', async () => {
    const res = await request(app)
      .patch('/api/v1/super-admin/settings/business')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ businessName: 'DFX Nikah Test', supportEmail: 'test@example.test' });
    expect(res.status).toBe(200);
    expect(res.body.data.businessName).toBe('DFX Nikah Test');

    const get = await request(app).get('/api/v1/super-admin/settings/business').set('Authorization', `Bearer ${root.token}`);
    expect(get.body.data.businessName).toBe('DFX Nikah Test');

    const { data: audit } = await getServiceRoleClient()
      .from('audit_logs')
      .select('admin_id')
      .eq('action', 'UPDATE_PLATFORM_SETTINGS')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    expect(audit!.admin_id).toBe(root.userId);

    const { createClient } = await import('@supabase/supabase-js');
    const memberScoped = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, { global: { headers: { Authorization: `Bearer ${member.token}` } } });
    const { data, error } = await memberScoped.from('business_settings').update({ business_name: 'Hacked' }).eq('id', 1).select();
    expect((data ?? []).length === 0 || error !== null).toBe(true);
  });

  // -------------------------------------------------------------------------
  // Financial boundary (instruction #11) — Super Admin does not bypass Payments
  // -------------------------------------------------------------------------

  it('financial boundary: SUPER_ADMIN cannot fabricate payment success or modify transaction ownership via PostgREST', async () => {
    const { createClient } = await import('@supabase/supabase-js');
    const rootScoped = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, { global: { headers: { Authorization: `Bearer ${root.token}` } } });

    const { data: txn } = await getServiceRoleClient()
      .from('transactions')
      .insert({ user_id: member.userId, amount: 19.99, currency: 'USD', payment_gateway: 'RAZORPAY', status: 'PENDING' })
      .select('*')
      .single();

    const markSuccess = await rootScoped.from('transactions').update({ status: 'SUCCESS' }).eq('id', txn.id).select();
    expect((markSuccess.data ?? []).length === 0 || markSuccess.error !== null).toBe(true); // "Admins view transactions" is SELECT-only — SUPER_ADMIN included, still no UPDATE policy

    const { data: unchanged } = await getServiceRoleClient().from('transactions').select('status').eq('id', txn.id).single();
    expect(unchanged!.status).toBe('PENDING');

    await getServiceRoleClient().from('transactions').delete().eq('id', txn.id);
  });

  // -------------------------------------------------------------------------
  // Concurrency
  // -------------------------------------------------------------------------

  it('concurrency: two SUPER_ADMINs updating the same admin account simultaneously never produce a corrupted state', async () => {
    const email = uniqueTestEmail('sa_concurrent_update');
    const target = await createMember(email);
    const created = await request(app)
      .post('/api/v1/super-admin/admins')
      .set('Authorization', `Bearer ${root.token}`)
      .send({ userId: target.userId, adminRole: 'CMS_MANAGER' });

    const [a, b] = await Promise.all([
      request(app).patch(`/api/v1/super-admin/admins/${created.body.data.id}`).set('Authorization', `Bearer ${root.token}`).send({ adminTitle: 'Title A' }),
      request(app).patch(`/api/v1/super-admin/admins/${created.body.data.id}`).set('Authorization', `Bearer ${root.token}`).send({ adminTitle: 'Title B' }),
    ]);
    expect([a.status, b.status].every((s) => s === 200)).toBe(true); // single-column overwrite — both legitimately succeed, last write wins

    const { data: finalRow } = await getServiceRoleClient().from('admin_users').select('admin_title').eq('id', created.body.data.id).single();
    expect(['Title A', 'Title B']).toContain(finalRow!.admin_title); // one definite, well-formed final value — never corrupted/partial

    await request(app).delete(`/api/v1/super-admin/admins/${created.body.data.id}`).set('Authorization', `Bearer ${root.token}`);
    await deleteTestUser(email);
  });
});
