import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, uniqueTestEmail } from './testUtils';

const app = createApp();

async function createApprovedMember(email: string, gender: 'male' | 'female') {
  const reg = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'TestPass123!', firstName: 'Jest', lastName: 'Notif' });
  const token = reg.body.data.token as string;
  const userId = reg.body.data.user.id as string;
  await request(app)
    .patch('/api/v1/profile/basic')
    .set('Authorization', `Bearer ${token}`)
    .send({ gender, dateOfBirth: '1994-01-01', maritalStatus: 'never_married' });
  await getServiceRoleClient().from('user_profiles').update({ is_profile_approved: true }).eq('user_id', userId);
  return { token, userId };
}

function typesOf(res: request.Response): string[] {
  return res.body.data.map((n: { type: string }) => n.type);
}

describe('Notifications module (against real local Supabase — no mocks)', () => {
  const emails = { a: uniqueTestEmail('notif_a'), b: uniqueTestEmail('notif_b') };
  let a: { token: string; userId: string };
  let b: { token: string; userId: string };

  beforeAll(async () => {
    a = await createApprovedMember(emails.a, 'male');
    b = await createApprovedMember(emails.b, 'female');
  });

  afterAll(async () => {
    await Promise.all(Object.values(emails).map((e) => deleteTestUser(e)));
  });

  // -------------------------------------------------------------------------
  // Access control
  // -------------------------------------------------------------------------

  it('unauthenticated access is rejected on every notification endpoint', async () => {
    expect((await request(app).get('/api/v1/notifications')).status).toBe(401);
    expect((await request(app).get('/api/v1/notifications/unread-count')).status).toBe(401);
    expect((await request(app).post('/api/v1/notifications/mark-all-read')).status).toBe(401);
  });

  it('there is no endpoint for a client to create a notification', async () => {
    const res = await request(app)
      .post('/api/v1/notifications')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ userId: b.userId, type: 'INTEREST_RECEIVED', title: 'forged', description: 'forged' });
    expect(res.status).toBe(404); // route does not exist
  });

  it('a member cannot INSERT a notification directly through the database either', async () => {
    // Proves the API surface is not the only thing preventing forgery:
    // `notifications` has no INSERT grant/policy for `authenticated`.
    const reg = await request(app).post('/api/v1/auth/login').send({ email: emails.a, password: 'TestPass123!' });
    const { createClient } = await import('@supabase/supabase-js');
    const userClient = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
      global: { headers: { Authorization: `Bearer ${reg.body.data.token}` } },
    });
    const { error } = await userClient
      .from('notifications')
      .insert({ user_id: b.userId, type: 'INTEREST_RECEIVED', title: 'forged', description: 'forged' });
    expect(error).not.toBeNull();
  });

  // -------------------------------------------------------------------------
  // Cross-domain: real business services must produce the notifications
  // -------------------------------------------------------------------------

  it('CROSS-DOMAIN: sending an interest notifies the RECIPIENT (not the sender)', async () => {
    const send = await request(app)
      .post('/api/v1/interests/send')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ targetUserId: b.userId });
    expect(send.status).toBe(201);

    const forB = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${b.token}`);
    expect(typesOf(forB)).toContain('INTEREST_RECEIVED');
    expect(forB.body.data[0].actor.id).toBe(a.userId);

    const forA = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${a.token}`);
    expect(typesOf(forA)).not.toContain('INTEREST_RECEIVED');
  });

  it('no notification is created when the business operation fails (duplicate interest)', async () => {
    const before = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${b.token}`);
    const beforeCount = before.body.data.length;

    const dup = await request(app)
      .post('/api/v1/interests/send')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ targetUserId: b.userId });
    expect(dup.status).toBe(409);

    const after = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${b.token}`);
    expect(after.body.data.length).toBe(beforeCount);
  });

  it('CROSS-DOMAIN: accepting an interest notifies the ORIGINAL SENDER', async () => {
    const { data: interest } = await getServiceRoleClient()
      .from('interests')
      .select('id')
      .eq('from_user_id', a.userId)
      .eq('to_user_id', b.userId)
      .single();

    const accept = await request(app).post(`/api/v1/interests/${interest!.id}/accept`).set('Authorization', `Bearer ${b.token}`);
    expect(accept.status).toBe(200);

    const forA = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${a.token}`);
    expect(typesOf(forA)).toContain('INTEREST_ACCEPTED');
    expect(forA.body.data[0].actor.id).toBe(b.userId);
  });

  it('CROSS-DOMAIN: sending a message notifies the recipient, without leaking message content', async () => {
    const conv = await request(app)
      .post('/api/v1/messages/conversations/get-or-create')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ profileId: b.userId });

    const secret = 'this private text must not appear in any notification';
    await request(app)
      .post(`/api/v1/messages/${conv.body.data.conversationId}`)
      .set('Authorization', `Bearer ${a.token}`)
      .send({ type: 'TEXT', content: secret });

    const forB = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${b.token}`);
    expect(typesOf(forB)).toContain('MESSAGE_RECEIVED');
    expect(JSON.stringify(forB.body)).not.toContain(secret);
  });

  it('CROSS-DOMAIN: mutual interest produces a NEW_MATCH notification for BOTH users', async () => {
    const emailX = uniqueTestEmail('notif_match_x');
    const emailY = uniqueTestEmail('notif_match_y');
    const x = await createApprovedMember(emailX, 'male');
    const y = await createApprovedMember(emailY, 'female');

    await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${y.token}`).send({ targetUserId: x.userId });
    await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${x.token}`).send({ targetUserId: y.userId });

    const forX = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${x.token}`);
    const forY = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${y.token}`);
    expect(typesOf(forX)).toContain('NEW_MATCH');
    expect(typesOf(forY)).toContain('NEW_MATCH');

    await deleteTestUser(emailX);
    await deleteTestUser(emailY);
  });

  it('CROSS-DOMAIN: rejecting an interest notifies the sender without naming the decliner', async () => {
    const emailP = uniqueTestEmail('notif_rej_p');
    const emailQ = uniqueTestEmail('notif_rej_q');
    const p = await createApprovedMember(emailP, 'male');
    const q = await createApprovedMember(emailQ, 'female');

    const send = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${p.token}`).send({ targetUserId: q.userId });
    await request(app).delete(`/api/v1/interests/${send.body.data.interestId}/reject`).set('Authorization', `Bearer ${q.token}`);

    const forP = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${p.token}`);
    const declined = forP.body.data.find((n: { type: string }) => n.type === 'INTEREST_DECLINED');
    expect(declined).toBeDefined();
    expect(declined.description).not.toContain('Jest');

    await deleteTestUser(emailP);
    await deleteTestUser(emailQ);
  });

  // -------------------------------------------------------------------------
  // Ownership / IDOR
  // -------------------------------------------------------------------------

  it('cross-user isolation: a member never sees another member\'s notifications', async () => {
    const forA = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${a.token}`);
    const forB = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${b.token}`);

    const idsA = new Set(forA.body.data.map((n: { id: string }) => n.id));
    const overlap = forB.body.data.filter((n: { id: string }) => idsA.has(n.id));
    expect(overlap).toHaveLength(0);
  });

  it('IDOR: a member cannot mark another member\'s notification as read', async () => {
    const forB = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${b.token}`);
    const targetId = forB.body.data[0].id;

    const res = await request(app).patch(`/api/v1/notifications/${targetId}/read`).set('Authorization', `Bearer ${a.token}`);
    expect(res.status).toBe(404);

    // ...and it genuinely remains unread for its real owner.
    const { data } = await getServiceRoleClient().from('notifications').select('is_read').eq('id', targetId).single();
    expect(data!.is_read).toBe(false);
  });

  it('invalid notification id returns 404', async () => {
    const res = await request(app)
      .patch('/api/v1/notifications/00000000-0000-0000-0000-000000000000/read')
      .set('Authorization', `Bearer ${a.token}`);
    expect(res.status).toBe(404);
  });

  // -------------------------------------------------------------------------
  // Read state / unread count / pagination / ordering
  // -------------------------------------------------------------------------

  it('unread count is computed from persisted rows and decreases when one is read', async () => {
    const before = await request(app).get('/api/v1/notifications/unread-count').set('Authorization', `Bearer ${b.token}`);
    expect(before.body.data.count).toBeGreaterThan(0);

    const list = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${b.token}`);
    const unread = list.body.data.find((n: { isRead: boolean }) => !n.isRead);

    const read = await request(app).patch(`/api/v1/notifications/${unread.id}/read`).set('Authorization', `Bearer ${b.token}`);
    expect(read.status).toBe(200);

    const after = await request(app).get('/api/v1/notifications/unread-count').set('Authorization', `Bearer ${b.token}`);
    expect(after.body.data.count).toBe(before.body.data.count - 1);
  });

  it('unreadOnly filter returns only unread notifications', async () => {
    const res = await request(app).get('/api/v1/notifications?unreadOnly=true').set('Authorization', `Bearer ${b.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.every((n: { isRead: boolean }) => !n.isRead)).toBe(true);
  });

  it('mark-all-read clears the unread count and reports how many were updated', async () => {
    const beforeCount = (await request(app).get('/api/v1/notifications/unread-count').set('Authorization', `Bearer ${b.token}`)).body.data
      .count;

    const res = await request(app).post('/api/v1/notifications/mark-all-read').set('Authorization', `Bearer ${b.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.count).toBe(beforeCount);

    const after = await request(app).get('/api/v1/notifications/unread-count').set('Authorization', `Bearer ${b.token}`);
    expect(after.body.data.count).toBe(0);
  });

  it('mark-all-read only affects the caller, never another member', async () => {
    const otherBefore = (await request(app).get('/api/v1/notifications/unread-count').set('Authorization', `Bearer ${a.token}`)).body.data
      .count;
    await request(app).post('/api/v1/notifications/mark-all-read').set('Authorization', `Bearer ${b.token}`);
    const otherAfter = (await request(app).get('/api/v1/notifications/unread-count').set('Authorization', `Bearer ${a.token}`)).body.data
      .count;
    expect(otherAfter).toBe(otherBefore);
  });

  it('pagination + deterministic ordering: pages are newest-first and never repeat a row', async () => {
    const emailZ = uniqueTestEmail('notif_page_z');
    const z = await createApprovedMember(emailZ, 'female');

    // Generate several real notifications for z via actual business events.
    for (let i = 0; i < 5; i += 1) {
      const emailSender = uniqueTestEmail(`notif_page_s${i}`);
      const sender = await createApprovedMember(emailSender, 'male');
      await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${sender.token}`).send({ targetUserId: z.userId });
      await deleteTestUser(emailSender);
    }

    const page1 = await request(app).get('/api/v1/notifications?limit=2&offset=0').set('Authorization', `Bearer ${z.token}`);
    const page2 = await request(app).get('/api/v1/notifications?limit=2&offset=2').set('Authorization', `Bearer ${z.token}`);

    expect(page1.body.data.length).toBe(2);
    const ids1 = page1.body.data.map((n: { id: string }) => n.id);
    const ids2 = page2.body.data.map((n: { id: string }) => n.id);
    expect(ids1.filter((id: string) => ids2.includes(id))).toHaveLength(0);

    const times = page1.body.data.map((n: { timestamp: string }) => new Date(n.timestamp).getTime());
    expect(times[0]).toBeGreaterThanOrEqual(times[1]);

    await deleteTestUser(emailZ);
  });

  it('response shape matches the documented NOTIF.001 contract', async () => {
    const res = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${a.token}`);
    const n = res.body.data[0];
    expect(n).toHaveProperty('id');
    expect(n).toHaveProperty('type');
    expect(n).toHaveProperty('title');
    expect(n).toHaveProperty('description');
    expect(n).toHaveProperty('timestamp');
    expect(n).toHaveProperty('isRead');
    expect(n).toHaveProperty('isArchived');
    expect(n).toHaveProperty('priority');
    expect(n).toHaveProperty('deepLink');
    expect(Array.isArray(n.actions)).toBe(true);
  });

  it('deep links and actions are internal app paths generated by the backend', async () => {
    const res = await request(app).get('/api/v1/notifications').set('Authorization', `Bearer ${a.token}`);
    for (const n of res.body.data) {
      if (n.deepLink) expect(n.deepLink.startsWith('/')).toBe(true);
      for (const action of n.actions) expect(action.url.startsWith('/')).toBe(true);
    }
  });
});
