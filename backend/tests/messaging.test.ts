import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, uniqueTestEmail } from './testUtils';

const app = createApp();

async function createApprovedMember(email: string, gender: 'male' | 'female') {
  const reg = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'TestPass123!', firstName: 'Jest', lastName: 'Msg' });
  const token = reg.body.data.token as string;
  const userId = reg.body.data.user.id as string;
  await request(app)
    .patch('/api/v1/profile/basic')
    .set('Authorization', `Bearer ${token}`)
    .send({ gender, dateOfBirth: '1994-01-01', maritalStatus: 'never_married' });
  await getServiceRoleClient().from('user_profiles').update({ is_profile_approved: true }).eq('user_id', userId);
  return { token, userId };
}

/** Establishes the ACCEPTED mutual interest that messaging requires. */
async function acceptMutualInterest(a: { token: string; userId: string }, b: { token: string; userId: string }) {
  const send = await request(app).post('/api/v1/interests/send').set('Authorization', `Bearer ${a.token}`).send({ targetUserId: b.userId });
  await request(app).post(`/api/v1/interests/${send.body.data.interestId}/accept`).set('Authorization', `Bearer ${b.token}`);
}

describe('Messaging module (against real local Supabase — no mocks)', () => {
  const emails = {
    a: uniqueTestEmail('msg_a'),
    b: uniqueTestEmail('msg_b'),
    c: uniqueTestEmail('msg_c'),
  };
  let a: { token: string; userId: string };
  let b: { token: string; userId: string };
  let c: { token: string; userId: string };
  let conversationId: string;

  beforeAll(async () => {
    a = await createApprovedMember(emails.a, 'male');
    b = await createApprovedMember(emails.b, 'female');
    c = await createApprovedMember(emails.c, 'female');
    await acceptMutualInterest(a, b);
  });

  afterAll(async () => {
    await Promise.all(Object.values(emails).map((e) => deleteTestUser(e)));
  });

  // -------------------------------------------------------------------------
  // Conversation creation + relationship eligibility
  // -------------------------------------------------------------------------

  it('unauthenticated creation is rejected', async () => {
    const res = await request(app).post('/api/v1/messages/conversations/get-or-create').send({ profileId: b.userId });
    expect(res.status).toBe(401);
  });

  it('invalid relationship: cannot open a conversation without an ACCEPTED interest', async () => {
    const res = await request(app)
      .post('/api/v1/messages/conversations/get-or-create')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ profileId: c.userId });
    expect(res.status).toBe(403);
  });

  it('cannot start a conversation with yourself', async () => {
    const res = await request(app)
      .post('/api/v1/messages/conversations/get-or-create')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ profileId: a.userId });
    expect(res.status).toBe(400);
  });

  it('create conversation: succeeds once a mutual interest is ACCEPTED', async () => {
    const res = await request(app)
      .post('/api/v1/messages/conversations/get-or-create')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ profileId: b.userId });
    expect(res.status).toBe(200);
    expect(res.body.data.conversationId).toBeDefined();
    conversationId = res.body.data.conversationId;
  });

  it('duplicate conversation: a second get-or-create returns the SAME conversation', async () => {
    const res = await request(app)
      .post('/api/v1/messages/conversations/get-or-create')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ profileId: b.userId });
    expect(res.status).toBe(200);
    expect(res.body.data.conversationId).toBe(conversationId);
  });

  it('either participant resolves to the same conversation (order-independent pair key)', async () => {
    const res = await request(app)
      .post('/api/v1/messages/conversations/get-or-create')
      .set('Authorization', `Bearer ${b.token}`)
      .send({ profileId: a.userId });
    expect(res.body.data.conversationId).toBe(conversationId);
  });

  it('concurrent creation: N simultaneous get-or-create calls yield exactly one conversation row', async () => {
    const emailX = uniqueTestEmail('msg_race_x');
    const emailY = uniqueTestEmail('msg_race_y');
    const x = await createApprovedMember(emailX, 'male');
    const y = await createApprovedMember(emailY, 'female');
    await acceptMutualInterest(x, y);

    const results = await Promise.all(
      Array.from({ length: 8 }, () =>
        request(app).post('/api/v1/messages/conversations/get-or-create').set('Authorization', `Bearer ${x.token}`).send({ profileId: y.userId }),
      ),
    );

    const ids = new Set(results.filter((r) => r.status === 200).map((r) => r.body.data.conversationId));
    expect(ids.size).toBe(1);

    const pairKey = [x.userId, y.userId].sort().join(':');
    const { count } = await getServiceRoleClient()
      .from('conversations')
      .select('id', { count: 'exact', head: true })
      .eq('pair_key', pairKey);
    expect(count).toBe(1);

    await deleteTestUser(emailX);
    await deleteTestUser(emailY);
  });

  // -------------------------------------------------------------------------
  // Participant authorization
  // -------------------------------------------------------------------------

  it('participant retrieval: conversation appears in both participants\' lists', async () => {
    const listA = await request(app).get('/api/v1/messages/conversations').set('Authorization', `Bearer ${a.token}`);
    const listB = await request(app).get('/api/v1/messages/conversations').set('Authorization', `Bearer ${b.token}`);
    expect(listA.body.data.map((c2: { id: string }) => c2.id)).toContain(conversationId);
    expect(listB.body.data.map((c2: { id: string }) => c2.id)).toContain(conversationId);
  });

  it('conversation list exposes the counterpart, never the caller, as the partner', async () => {
    const listA = await request(app).get('/api/v1/messages/conversations').set('Authorization', `Bearer ${a.token}`);
    const conv = listA.body.data.find((c2: { id: string }) => c2.id === conversationId);
    expect(conv.partners[0].id).toBe(b.userId);
  });

  it('non-participant blocked: C cannot read the A<->B conversation', async () => {
    const res = await request(app).get(`/api/v1/messages/${conversationId}`).set('Authorization', `Bearer ${c.token}`);
    expect(res.status).toBe(404);
  });

  it('non-participant blocked: C cannot send into the A<->B conversation', async () => {
    const res = await request(app)
      .post(`/api/v1/messages/${conversationId}`)
      .set('Authorization', `Bearer ${c.token}`)
      .send({ type: 'TEXT', content: 'let me in' });
    expect(res.status).toBe(404);
  });

  it('invalid conversation id returns 404, not a server error', async () => {
    const res = await request(app)
      .get('/api/v1/messages/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${a.token}`);
    expect(res.status).toBe(404);
  });

  // -------------------------------------------------------------------------
  // Messages
  // -------------------------------------------------------------------------

  it('send text: succeeds and derives senderId from the JWT, ignoring any body-supplied senderId', async () => {
    const res = await request(app)
      .post(`/api/v1/messages/${conversationId}`)
      .set('Authorization', `Bearer ${a.token}`)
      .send({ type: 'TEXT', content: 'Salam, nice to connect.', senderId: c.userId });
    expect(res.status).toBe(201);
    expect(res.body.data.senderId).toBe(a.userId);
    expect(res.body.data.status).toBe('SENT');
  });

  it('malformed payload: TEXT without content is rejected', async () => {
    const res = await request(app).post(`/api/v1/messages/${conversationId}`).set('Authorization', `Bearer ${a.token}`).send({ type: 'TEXT' });
    expect(res.status).toBe(400);
  });

  it('server-side moderation rejects contact details even though the UI also checks', async () => {
    const res = await request(app)
      .post(`/api/v1/messages/${conversationId}`)
      .set('Authorization', `Bearer ${a.token}`)
      .send({ type: 'TEXT', content: 'reach me at test@example.com' });
    expect(res.status).toBe(400);
  });

  it('system message types cannot be forged by a client', async () => {
    const res = await request(app)
      .post(`/api/v1/messages/${conversationId}`)
      .set('Authorization', `Bearer ${a.token}`)
      .send({ type: 'SYSTEM_NOTICE', content: 'Official platform notice' });
    expect(res.status).toBe(400);
  });

  it('voice message rejects a storage key belonging to another user', async () => {
    const res = await request(app)
      .post(`/api/v1/messages/${conversationId}`)
      .set('Authorization', `Bearer ${a.token}`)
      .send({ type: 'VOICE', url: `${b.userId}/stolen.webm`, durationMs: 3000 });
    expect(res.status).toBe(403);
  });

  it('retrieve messages: participant sees the conversation history', async () => {
    const res = await request(app).get(`/api/v1/messages/${conversationId}`).set('Authorization', `Bearer ${a.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.data.length).toBeGreaterThan(0);
  });

  it('ordering + pagination: cursor paging is deterministic and covers all messages exactly once', async () => {
    for (let i = 0; i < 6; i += 1) {
      await request(app)
        .post(`/api/v1/messages/${conversationId}`)
        .set('Authorization', `Bearer ${a.token}`)
        .send({ type: 'TEXT', content: `sequential message number ${i}` });
    }

    const seen: string[] = [];
    let cursor: string | null = null;
    let guard = 0;

    do {
      const url = `/api/v1/messages/${conversationId}?limit=2${cursor ? `&cursor=${cursor}` : ''}`;
      const page: request.Response = await request(app).get(url).set('Authorization', `Bearer ${a.token}`);
      expect(page.status).toBe(200);
      seen.push(...page.body.data.data.map((m: { id: string }) => m.id));
      cursor = page.body.data.nextCursor;
      guard += 1;
    } while (cursor && guard < 20);

    expect(new Set(seen).size).toBe(seen.length); // no duplicates across pages
    expect(seen.length).toBeGreaterThanOrEqual(7);
  });

  it('concurrent sends all persist without loss', async () => {
    const before = await request(app).get(`/api/v1/messages/${conversationId}?limit=100`).set('Authorization', `Bearer ${a.token}`);
    const beforeCount = before.body.data.data.length;

    await Promise.all(
      Array.from({ length: 5 }, (_, i) =>
        request(app)
          .post(`/api/v1/messages/${conversationId}`)
          .set('Authorization', `Bearer ${b.token}`)
          .send({ type: 'TEXT', content: `concurrent burst ${i}` }),
      ),
    );

    const after = await request(app).get(`/api/v1/messages/${conversationId}?limit=100`).set('Authorization', `Bearer ${a.token}`);
    expect(after.body.data.data.length).toBe(beforeCount + 5);
  });

  // -------------------------------------------------------------------------
  // Unread state / read receipts
  // -------------------------------------------------------------------------

  it('unread count increments for the recipient and clears when a message is read', async () => {
    const listBefore = await request(app).get('/api/v1/messages/conversations').set('Authorization', `Bearer ${a.token}`);
    const convBefore = listBefore.body.data.find((x: { id: string }) => x.id === conversationId);
    expect(convBefore.unreadCount).toBeGreaterThan(0);

    const messages = await request(app).get(`/api/v1/messages/${conversationId}`).set('Authorization', `Bearer ${a.token}`);
    const fromB = messages.body.data.data.find((m: { senderId: string }) => m.senderId === b.userId);

    const read = await request(app).patch(`/api/v1/messages/${fromB.id}/read`).set('Authorization', `Bearer ${a.token}`);
    expect(read.status).toBe(200);

    const listAfter = await request(app).get('/api/v1/messages/conversations').set('Authorization', `Bearer ${a.token}`);
    const convAfter = listAfter.body.data.find((x: { id: string }) => x.id === conversationId);
    expect(convAfter.unreadCount).toBe(0);
  });

  it('cannot mark your own message as read', async () => {
    const messages = await request(app).get(`/api/v1/messages/${conversationId}`).set('Authorization', `Bearer ${a.token}`);
    const own = messages.body.data.data.find((m: { senderId: string }) => m.senderId === a.userId);
    const res = await request(app).patch(`/api/v1/messages/${own.id}/read`).set('Authorization', `Bearer ${a.token}`);
    expect(res.status).toBe(400);
  });

  it('non-participant cannot mark another conversation\'s message as read (IDOR)', async () => {
    const messages = await request(app).get(`/api/v1/messages/${conversationId}`).set('Authorization', `Bearer ${a.token}`);
    const target = messages.body.data.data[0];
    const res = await request(app).patch(`/api/v1/messages/${target.id}/read`).set('Authorization', `Bearer ${c.token}`);
    expect(res.status).toBe(404);
  });

  // -------------------------------------------------------------------------
  // Archive + block
  // -------------------------------------------------------------------------

  it('archive removes the conversation from the caller\'s list but not the other participant\'s', async () => {
    const emailP = uniqueTestEmail('msg_arch_p');
    const emailQ = uniqueTestEmail('msg_arch_q');
    const p = await createApprovedMember(emailP, 'male');
    const q = await createApprovedMember(emailQ, 'female');
    await acceptMutualInterest(p, q);
    const conv = await request(app)
      .post('/api/v1/messages/conversations/get-or-create')
      .set('Authorization', `Bearer ${p.token}`)
      .send({ profileId: q.userId });
    const convId = conv.body.data.conversationId;

    await request(app).delete(`/api/v1/messages/conversations/${convId}`).set('Authorization', `Bearer ${p.token}`);

    const listP = await request(app).get('/api/v1/messages/conversations').set('Authorization', `Bearer ${p.token}`);
    const listQ = await request(app).get('/api/v1/messages/conversations').set('Authorization', `Bearer ${q.token}`);
    expect(listP.body.data.map((x: { id: string }) => x.id)).not.toContain(convId);
    expect(listQ.body.data.map((x: { id: string }) => x.id)).toContain(convId);

    await deleteTestUser(emailP);
    await deleteTestUser(emailQ);
  });

  it('blocking a user prevents further messaging in an existing conversation', async () => {
    const emailR = uniqueTestEmail('msg_block_r');
    const emailS = uniqueTestEmail('msg_block_s');
    const r = await createApprovedMember(emailR, 'male');
    const s = await createApprovedMember(emailS, 'female');
    await acceptMutualInterest(r, s);
    const conv = await request(app)
      .post('/api/v1/messages/conversations/get-or-create')
      .set('Authorization', `Bearer ${r.token}`)
      .send({ profileId: s.userId });
    const convId = conv.body.data.conversationId;

    const okBefore = await request(app)
      .post(`/api/v1/messages/${convId}`)
      .set('Authorization', `Bearer ${r.token}`)
      .send({ type: 'TEXT', content: 'hello before the block' });
    expect(okBefore.status).toBe(201);

    const block = await request(app).post(`/api/v1/messages/${s.userId}/block`).set('Authorization', `Bearer ${r.token}`);
    expect(block.status).toBe(200);

    const blockedSend = await request(app)
      .post(`/api/v1/messages/${convId}`)
      .set('Authorization', `Bearer ${r.token}`)
      .send({ type: 'TEXT', content: 'after the block' });
    expect(blockedSend.status).toBe(403);

    const blockedOther = await request(app)
      .post(`/api/v1/messages/${convId}`)
      .set('Authorization', `Bearer ${s.token}`)
      .send({ type: 'TEXT', content: 'reply after being blocked' });
    expect(blockedOther.status).toBe(403);

    await deleteTestUser(emailR);
    await deleteTestUser(emailS);
  });
});
