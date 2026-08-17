import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, promoteUserScope, uniqueTestEmail } from './testUtils';

const app = createApp();

function pngBuffer(): Buffer {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUAAscHIrbCAAAAAElFTkSuQmCC',
    'base64',
  );
}

async function createMember(email: string) {
  const reg = await request(app).post('/api/v1/auth/register').send({ email, password: 'TestPass123!', firstName: 'Jest', lastName: 'Verify' });
  return { token: reg.body.data.token as string, userId: reg.body.data.user.id as string };
}

function submit(token: string, opts: { withBack?: boolean; noFront?: boolean; noSelfie?: boolean; docNumber?: string } = {}) {
  const req = request(app)
    .post('/api/v1/verification/submit')
    .set('Authorization', `Bearer ${token}`)
    .field('documentTypeCode', 'PASSPORT')
    .field('documentNumber', opts.docNumber ?? 'A1234567');
  if (!opts.noFront) req.attach('frontImage', pngBuffer(), 'front.png');
  if (opts.withBack) req.attach('backImage', pngBuffer(), 'back.png');
  if (!opts.noSelfie) req.attach('selfieImage', pngBuffer(), 'selfie.png');
  return req;
}

describe('Verification module (against real local Supabase — no mocks)', () => {
  const emails = { member: uniqueTestEmail('verif_member'), admin: uniqueTestEmail('verif_admin') };
  let member: { token: string; userId: string };
  let admin: { token: string; userId: string };

  beforeAll(async () => {
    member = await createMember(emails.member);
    admin = await createMember(emails.admin);
    await promoteUserScope(emails.admin, 'ADMIN');
  });

  afterAll(async () => {
    await deleteTestUser(emails.member);
    await deleteTestUser(emails.admin);
  });

  // -------------------------------------------------------------------------
  // Access control
  // -------------------------------------------------------------------------

  it('unauthenticated access is rejected', async () => {
    expect((await request(app).get('/api/v1/verification/status')).status).toBe(401);
    expect((await request(app).get('/api/v1/admin/verification/pending')).status).toBe(401);
  });

  it('a MEMBER cannot access the admin queue or review endpoint', async () => {
    const queue = await request(app).get('/api/v1/admin/verification/pending').set('Authorization', `Bearer ${member.token}`);
    expect(queue.status).toBe(403);

    const review = await request(app)
      .post('/api/v1/admin/verification/00000000-0000-0000-0000-000000000000/review')
      .set('Authorization', `Bearer ${member.token}`)
      .send({ action: 'APPROVE' });
    expect(review.status).toBe(403);
  });

  it('status before any submission reports NOT_STARTED', async () => {
    const res = await request(app).get('/api/v1/verification/status').set('Authorization', `Bearer ${member.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('NOT_STARTED');
    expect(res.body.data.documents).toHaveLength(0);
  });

  // -------------------------------------------------------------------------
  // Submission: government ID + selfie
  // -------------------------------------------------------------------------

  it('malformed payload: missing selfie is rejected', async () => {
    const res = await submit(member.token, { noSelfie: true });
    expect(res.status).toBe(400);
  });

  it('malformed payload: missing front image is rejected', async () => {
    const res = await submit(member.token, { noFront: true });
    expect(res.status).toBe(400);
  });

  it('submit: government ID + selfie succeeds and never fakes liveness', async () => {
    const res = await submit(member.token, { withBack: true });
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('PENDING');
    expect(res.body.data.userId).toBe(member.userId);

    const { data } = await getServiceRoleClient().from('verification_documents').select('liveness_verified').eq('user_id', member.userId).single();
    expect(data!.liveness_verified).toBe(false); // honest — no provider exists, never faked
  });

  it('document privacy: documentNumber and raw image URLs never appear in the status response', async () => {
    const res = await request(app).get('/api/v1/verification/status').set('Authorization', `Bearer ${member.token}`);
    const body = JSON.stringify(res.body);
    expect(body).not.toContain('A1234567');
    expect(body.toLowerCase()).not.toContain('front.png');
  });

  it('duplicate submission: cannot resubmit while PENDING', async () => {
    const res = await submit(member.token);
    expect(res.status).toBe(409);
  });

  it('concurrent submissions: N simultaneous submits while none exists yet result in exactly one row', async () => {
    const email = uniqueTestEmail('verif_race');
    const racer = await createMember(email);

    const results = await Promise.all(Array.from({ length: 5 }, () => submit(racer.token, { withBack: true })));
    const successCount = results.filter((r) => r.status === 201).length;
    expect(successCount).toBe(1);

    const { count } = await getServiceRoleClient()
      .from('verification_documents')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', racer.userId);
    expect(count).toBe(1);

    await deleteTestUser(email);
  });

  // -------------------------------------------------------------------------
  // IDOR / document privacy
  // -------------------------------------------------------------------------

  it('IDOR: another member cannot read this member\'s verification status/documents', async () => {
    const email = uniqueTestEmail('verif_other');
    const other = await createMember(email);

    const res = await request(app).get('/api/v1/verification/status').set('Authorization', `Bearer ${other.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('NOT_STARTED'); // sees only their OWN (nonexistent) case, never member's

    await deleteTestUser(email);
  });

  it('storage: a non-owner, non-admin cannot generate a signed URL for another member\'s document', async () => {
    const email = uniqueTestEmail('verif_stranger');
    const stranger = await createMember(email);
    const { createClient } = await import('@supabase/supabase-js');
    const strangerClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
      global: { headers: { Authorization: `Bearer ${stranger.token}` } },
    });

    const { data: row } = await getServiceRoleClient().from('verification_documents').select('front_image_url').eq('user_id', member.userId).single();
    const { data: signed, error } = await strangerClient.storage.from('verification-documents').createSignedUrl(row!.front_image_url, 60);

    // RLS denies the underlying object read, so no usable signed URL is produced.
    expect(signed === null || error !== null).toBe(true);

    await deleteTestUser(email);
  });

  it('anon cannot read verification_documents at all', async () => {
    const { createClient } = await import('@supabase/supabase-js');
    const anonClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
    const { data, error } = await anonClient.from('verification_documents').select('id').eq('user_id', member.userId);
    expect((data ?? []).length === 0 || error !== null).toBe(true);
  });

  // -------------------------------------------------------------------------
  // Admin review: approve / reject / resubmission
  // -------------------------------------------------------------------------

  it('admin queue lists the pending case with short-lived signed image URLs', async () => {
    const res = await request(app).get('/api/v1/admin/verification/pending').set('Authorization', `Bearer ${admin.token}`);
    expect(res.status).toBe(200);
    const item = res.body.data.find((x: { userId: string }) => x.userId === member.userId);
    expect(item).toBeDefined();
    expect(item.frontImageUrl).toContain('token=');
    expect(item.selfieUrl).toContain('token=');
  });

  it('admin review: invalid verification id returns 404', async () => {
    const res = await request(app)
      .post('/api/v1/admin/verification/00000000-0000-0000-0000-000000000000/review')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'APPROVE' });
    expect(res.status).toBe(404);
  });

  it('admin approve: succeeds, is audited, and notifies the member — Profile isVerified becomes true', async () => {
    const { data: row } = await getServiceRoleClient().from('verification_documents').select('id').eq('user_id', member.userId).single();

    const res = await request(app)
      .post(`/api/v1/admin/verification/${row!.id}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'APPROVE' });
    expect(res.status).toBe(200);

    const status = await request(app).get('/api/v1/verification/status').set('Authorization', `Bearer ${member.token}`);
    expect(status.body.data.status).toBe('APPROVED');

    // CROSS-DOMAIN: real Profile module now reports IDENTITY_VERIFIED, not the old email-confirmation proxy.
    const profile = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${member.token}`);
    expect(profile.body.data.isVerified).toBe(true);

    // CROSS-DOMAIN: a real notification was emitted via the shared notification service.
    const notif = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${member.token}`);
    expect(notif.body.data.some((n: { type: string }) => n.type === 'VERIFICATION_APPROVED')).toBe(true);

    // Audit trail recorded.
    const { data: audit } = await getServiceRoleClient()
      .from('audit_logs')
      .select('action, admin_id, entity_id')
      .eq('entity_id', row!.id)
      .eq('action', 'APPROVE_VERIFICATION')
      .maybeSingle();
    expect(audit).not.toBeNull();
    expect(audit!.admin_id).toBe(admin.userId);
  });

  it('cannot review an already-approved case again', async () => {
    const { data: row } = await getServiceRoleClient().from('verification_documents').select('id').eq('user_id', member.userId).single();
    const res = await request(app)
      .post(`/api/v1/admin/verification/${row!.id}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'REJECT', reasonCode: 'OTHER' });
    expect(res.status).toBe(409);
  });

  it('reject + resubmission flow: rejected -> resubmit allowed -> back to PENDING, without deleting history', async () => {
    const email = uniqueTestEmail('verif_reject_flow');
    const user = await createMember(email);
    await submit(user.token, { withBack: true });

    const { data: row } = await getServiceRoleClient().from('verification_documents').select('id').eq('user_id', user.userId).single();
    const reject = await request(app)
      .post(`/api/v1/admin/verification/${row!.id}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'REJECT', reasonCode: 'DOCUMENT_UNCLEAR', adminNote: 'blurry photo' });
    expect(reject.status).toBe(200);

    const statusAfterReject = await request(app).get('/api/v1/verification/status').set('Authorization', `Bearer ${user.token}`);
    expect(statusAfterReject.body.data.status).toBe('REJECTED');
    expect(statusAfterReject.body.data.rejectionReason).toContain('unclear');

    // BAD-message check: the safe reason never contains the raw internal code.
    expect(statusAfterReject.body.data.rejectionReason).not.toContain('DOCUMENT_UNCLEAR');

    // CROSS-DOMAIN notification for the rejection.
    const notif = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${user.token}`);
    expect(notif.body.data.some((n: { type: string }) => n.type === 'VERIFICATION_REJECTED')).toBe(true);

    // Cannot resubmit while... wait, REJECTED IS resubmittable per the state machine.
    const resubmit = await submit(user.token, { withBack: true, docNumber: 'B7654321' });
    expect(resubmit.status).toBe(201);
    expect(resubmit.body.data.status).toBe('PENDING');

    // Same row reused (UNIQUE(user_id)), not a second row — history preserved via audit_logs, not a second table row.
    const { count } = await getServiceRoleClient()
      .from('verification_documents')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.userId);
    expect(count).toBe(1);

    const { count: auditCount } = await getServiceRoleClient()
      .from('audit_logs')
      .select('id', { count: 'exact', head: true })
      .eq('entity_id', row!.id);
    expect(auditCount).toBeGreaterThanOrEqual(1); // the reject decision remains in the audit trail

    await deleteTestUser(email);
  });

  it('request resubmission flow: RESUBMIT status, safe notification, then resubmission succeeds', async () => {
    const email = uniqueTestEmail('verif_resubmit_flow');
    const user = await createMember(email);
    await submit(user.token, { withBack: true });

    const { data: row } = await getServiceRoleClient().from('verification_documents').select('id').eq('user_id', user.userId).single();
    const requestResubmit = await request(app)
      .post(`/api/v1/admin/verification/${row!.id}/review`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ action: 'REQUEST_RESUBMIT', reasonCode: 'DOCUMENT_EXPIRED' });
    expect(requestResubmit.status).toBe(200);

    const status = await request(app).get('/api/v1/verification/status').set('Authorization', `Bearer ${user.token}`);
    expect(status.body.data.status).toBe('RESUBMIT');

    const notif = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${user.token}`);
    expect(notif.body.data.some((n: { type: string }) => n.type === 'VERIFICATION_RESUBMISSION_REQUIRED')).toBe(true);

    const resubmit = await submit(user.token, { withBack: true, docNumber: 'C1112223' });
    expect(resubmit.status).toBe(201);
    expect(resubmit.body.data.status).toBe('PENDING');

    await deleteTestUser(email);
  });

  it('concurrency: two admins reviewing the same case simultaneously cannot both succeed', async () => {
    const email = uniqueTestEmail('verif_concurrent_review');
    const user = await createMember(email);
    await submit(user.token, { withBack: true });
    const { data: row } = await getServiceRoleClient().from('verification_documents').select('id').eq('user_id', user.userId).single();

    const [approve, reject] = await Promise.all([
      request(app).post(`/api/v1/admin/verification/${row!.id}/review`).set('Authorization', `Bearer ${admin.token}`).send({ action: 'APPROVE' }),
      request(app)
        .post(`/api/v1/admin/verification/${row!.id}/review`)
        .set('Authorization', `Bearer ${admin.token}`)
        .send({ action: 'REJECT', reasonCode: 'OTHER' }),
    ]);

    const statuses = [approve.status, reject.status].sort();
    expect(statuses).toEqual([200, 409]); // exactly one wins, the other sees a clean conflict — never both succeed

    const { data: finalRow } = await getServiceRoleClient().from('verification_documents').select('status').eq('id', row!.id).single();
    expect(['APPROVED', 'REJECTED']).toContain(finalRow!.status); // one definite final state, never both

    await deleteTestUser(email);
  });
});
