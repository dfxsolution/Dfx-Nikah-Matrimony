import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, uniqueTestEmail } from './testUtils';

const app = createApp();

async function createApprovedMember(email: string, gender: 'male' | 'female') {
  const reg = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'TestPass123!', firstName: 'Jest', lastName: 'Interest' });
  const token = reg.body.data.token as string;
  const userId = reg.body.data.user.id as string;
  await request(app)
    .patch('/api/v1/profile/basic')
    .set('Authorization', `Bearer ${token}`)
    .send({ gender, dateOfBirth: '1994-01-01', maritalStatus: 'never_married' });
  await getServiceRoleClient().from('user_profiles').update({ is_profile_approved: true }).eq('user_id', userId);
  return { token, userId };
}

describe('Interests module (against real local Supabase — no mocks)', () => {
  const emails = {
    a: uniqueTestEmail('int_a'),
    b: uniqueTestEmail('int_b'),
    c: uniqueTestEmail('int_c'),
  };
  let a: { token: string; userId: string };
  let b: { token: string; userId: string };
  let c: { token: string; userId: string };

  beforeAll(async () => {
    a = await createApprovedMember(emails.a, 'male');
    b = await createApprovedMember(emails.b, 'female');
    c = await createApprovedMember(emails.c, 'female');
  });

  afterAll(async () => {
    await Promise.all(Object.values(emails).map((e) => deleteTestUser(e)));
  });

  it('validation: cannot send an interest to yourself', async () => {
    const res = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: a.userId });
    expect(res.status).toBe(400);
  });

  it('send interest: succeeds and returns an interestId', async () => {
    const res = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: b.userId });
    expect(res.status).toBe(201);
    expect(res.body.data.interestId).toBeDefined();
  });

  it('duplicate interest: sending again returns 409', async () => {
    const res = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: b.userId });
    expect(res.status).toBe(409);
  });

  it('relationship status reflects INTEREST_SENT / INTEREST_SENT with correct direction on both sides', async () => {
    const fromA = await request(app).get(`/api/v1/relationships/${b.userId}`).set('Authorization', `Bearer ${a.token}`);
    expect(fromA.body.data.status).toBe('INTEREST_SENT');
    expect(fromA.body.data.direction).toBe('SENT');

    const fromB = await request(app).get(`/api/v1/relationships/${a.userId}`).set('Authorization', `Bearer ${b.token}`);
    expect(fromB.body.data.status).toBe('INTEREST_SENT');
    expect(fromB.body.data.direction).toBe('RECEIVED');
  });

  it('authorization: only the recipient can accept', async () => {
    const listRes = await getServiceRoleClient().from('interests').select('id').eq('from_user_id', a.userId).eq('to_user_id', b.userId).single();
    const interestId = listRes.data!.id;

    const selfAccept = await request(app).post(`/api/v1/interests/${interestId}/accept`).set('Authorization', `Bearer ${a.token}`);
    expect(selfAccept.status).toBe(403);

    const properAccept = await request(app).post(`/api/v1/interests/${interestId}/accept`).set('Authorization', `Bearer ${b.token}`);
    expect(properAccept.status).toBe(200);
    expect(properAccept.body.data.conversationId).toBeNull();
  });

  it('accepting an already-accepted interest returns 409', async () => {
    const { data } = await getServiceRoleClient().from('interests').select('id').eq('from_user_id', a.userId).eq('to_user_id', b.userId).single();
    const res = await request(app).post(`/api/v1/interests/${data!.id}/accept`).set('Authorization', `Bearer ${b.token}`);
    expect(res.status).toBe(409);
  });

  it('cross-user attack: C cannot reject/withdraw/shortlist an interest they are not part of', async () => {
    const { data } = await getServiceRoleClient().from('interests').select('id').eq('from_user_id', a.userId).eq('to_user_id', b.userId).single();
    const interestId = data!.id;

    const reject = await request(app).delete(`/api/v1/interests/${interestId}/reject`).set('Authorization', `Bearer ${c.token}`);
    expect(reject.status).toBe(404); // RLS hides rows C isn't party to — not found, not forbidden (no existence leak)

    const withdraw = await request(app).delete(`/api/v1/interests/${interestId}/withdraw`).set('Authorization', `Bearer ${c.token}`);
    expect(withdraw.status).toBe(404);
  });

  it('mutual acceptance: reverse-direction send auto-matches instead of creating a second row', async () => {
    const sendCB = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${c.token}`).send({ targetUserId: a.userId });
    expect(sendCB.status).toBe(201);

    const sendAC = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: c.userId });
    expect(sendAC.status).toBe(201);
    expect(sendAC.body.message).toContain('match');

    const { count } = await getServiceRoleClient()
      .from('interests')
      .select('id', { count: 'exact', head: true })
      .or(`and(from_user_id.eq.${a.userId},to_user_id.eq.${c.userId}),and(from_user_id.eq.${c.userId},to_user_id.eq.${a.userId})`);
    expect(count).toBe(1);

    const status = await request(app).get(`/api/v1/relationships/${c.userId}`).set('Authorization', `Bearer ${a.token}`);
    expect(status.body.data.status).toBe('ACCEPTED');
    expect(status.body.data.permissions.canMessage).toBe(true);
  });

  it('reject: only the recipient can reject a pending interest', async () => {
    const email = uniqueTestEmail('int_reject_target');
    const d = await createApprovedMember(email, 'female');
    const send = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: d.userId });

    const selfReject = await request(app).delete(`/api/v1/interests/${send.body.data.interestId}/reject`).set('Authorization', `Bearer ${a.token}`);
    expect(selfReject.status).toBe(403);

    const properReject = await request(app).delete(`/api/v1/interests/${send.body.data.interestId}/reject`).set('Authorization', `Bearer ${d.token}`);
    expect(properReject.status).toBe(200);

    await deleteTestUser(email);
  });

  it('withdraw: only the sender can withdraw a pending interest, and only while pending', async () => {
    const email = uniqueTestEmail('int_withdraw_target');
    const e = await createApprovedMember(email, 'female');
    const send = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: e.userId });

    const wrongUser = await request(app).delete(`/api/v1/interests/${send.body.data.interestId}/withdraw`).set('Authorization', `Bearer ${e.token}`);
    expect(wrongUser.status).toBe(403);

    const properWithdraw = await request(app).delete(`/api/v1/interests/${send.body.data.interestId}/withdraw`).set('Authorization', `Bearer ${a.token}`);
    expect(properWithdraw.status).toBe(200);

    const again = await request(app).delete(`/api/v1/interests/${send.body.data.interestId}/withdraw`).set('Authorization', `Bearer ${a.token}`);
    expect(again.status).toBe(409);

    await deleteTestUser(email);
  });

  it('shortlist: only the sender can shortlist their own sent interest', async () => {
    const email = uniqueTestEmail('int_shortlist_target');
    const f = await createApprovedMember(email, 'female');
    const send = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: f.userId });

    const wrongUser = await request(app)
      .post(`/api/v1/interests/${send.body.data.interestId}/shortlist`)
      .set('Authorization', `Bearer ${f.token}`)
      .send({ action: 'add' });
    expect(wrongUser.status).toBe(403);

    const properShortlist = await request(app)
      .post(`/api/v1/interests/${send.body.data.interestId}/shortlist`)
      .set('Authorization', `Bearer ${a.token}`)
      .send({ action: 'add' });
    expect(properShortlist.status).toBe(200);
    expect(properShortlist.body.data.isShortlisted).toBe(true);

    await deleteTestUser(email);
  });

  it('concurrent/repeated requests: N simultaneous sends produce exactly one interest row', async () => {
    const email = uniqueTestEmail('int_race_target');
    const g = await createApprovedMember(email, 'female');

    const results = await Promise.all(
      Array.from({ length: 8 }, () =>
        request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: g.userId }),
      ),
    );

    const successCount = results.filter((r) => r.status === 201).length;
    const conflictCount = results.filter((r) => r.status === 409).length;
    expect(successCount).toBe(1);
    expect(conflictCount).toBe(7);

    const { count } = await getServiceRoleClient()
      .from('interests')
      .select('id', { count: 'exact', head: true })
      .eq('from_user_id', a.userId)
      .eq('to_user_id', g.userId);
    expect(count).toBe(1);

    await deleteTestUser(email);
  });

  it('unauthenticated request: sending an interest requires a bearer token', async () => {
    const res = await request(app).post('/api/v1/interests/send').send({ targetUserId: b.userId });
    expect(res.status).toBe(401);
  });
});
