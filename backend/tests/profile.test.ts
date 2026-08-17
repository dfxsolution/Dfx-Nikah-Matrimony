import request from 'supertest';
import { createApp } from '../src/app';
import { getServiceRoleClient } from '../src/config/supabase';
import { deleteTestUser, uniqueTestEmail } from './testUtils';

const app = createApp();

async function registerAndLogin(email: string, password: string) {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password, firstName: 'Jest', lastName: 'Profile' });
  return { token: res.body.data.token as string, userId: res.body.data.user.id as string };
}

describe('Profile module (against real local Supabase — no mocks)', () => {
  const emailA = uniqueTestEmail('profileA');
  const emailB = uniqueTestEmail('profileB');
  const password = 'TestPass123!';
  let tokenA: string;
  let userIdA: string;
  let tokenB: string;

  beforeAll(async () => {
    const a = await registerAndLogin(emailA, password);
    tokenA = a.token;
    userIdA = a.userId;
    const b = await registerAndLogin(emailB, password);
    tokenB = b.token;
  });

  afterAll(async () => {
    await deleteTestUser(emailA);
    await deleteTestUser(emailB);
  });

  it('GET /profile/me returns an empty-but-valid profile before any section is set', async () => {
    const res = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${tokenA}`);
    expect(res.status).toBe(200);
    expect(res.body.data.completionScore).toBe(0);
    expect(res.body.data.photos).toEqual([]);
  });

  it('PATCH /profile/personal before /profile/basic is rejected (creation ordering rule)', async () => {
    const res = await request(app)
      .patch('/api/v1/profile/personal')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ height: 170, languages: ['English'] });
    expect(res.status).toBe(400);
  });

  it('PATCH /profile/basic creates the profile row and raises completionScore', async () => {
    const res = await request(app)
      .patch('/api/v1/profile/basic')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ gender: 'male', dateOfBirth: '1995-05-15', maritalStatus: 'never_married' });
    expect(res.status).toBe(200);
    expect(res.body.data.completionScore).toBeGreaterThan(0);
  });

  it('PATCH /profile/personal now succeeds and increases completionScore', async () => {
    const before = (await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${tokenA}`)).body.data
      .completionScore;
    const res = await request(app)
      .patch('/api/v1/profile/personal')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ height: 178, weight: 75, complexion: 'fair', languages: ['English', 'Urdu'] });
    expect(res.status).toBe(200);
    expect(res.body.data.completionScore).toBeGreaterThan(before);
  });

  it('PATCH /profile/privacy accepts the widened visibility enum values', async () => {
    const res = await request(app)
      .patch('/api/v1/profile/privacy')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ profileVisibility: 'public', photoVisibility: 'request' });
    expect(res.status).toBe(200);
  });

  it('PATCH /profile/basic rejects an invalid enum value', async () => {
    const res = await request(app)
      .patch('/api/v1/profile/basic')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ gender: 'not-a-real-option' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('PATCH /profile/unknown-section is rejected', async () => {
    const res = await request(app)
      .patch('/api/v1/profile/unknown-section')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ foo: 'bar' });
    expect(res.status).toBe(400);
  });

  it('ownership: user B cannot see user A\'s profile while unapproved / non-members-visible', async () => {
    const res = await request(app).get(`/api/v1/profile/${userIdA}`).set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(404);
  });

  it('ownership: after approval + members visibility, user B CAN see user A\'s profile', async () => {
    const service = getServiceRoleClient();
    await service.from('user_profiles').update({ is_profile_approved: true, profile_visibility: 'members' }).eq('user_id', userIdA);

    const res = await request(app).get(`/api/v1/profile/${userIdA}`).set('Authorization', `Bearer ${tokenB}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(userIdA);
  });

  it('unauthenticated request: /profile/me requires a bearer token', async () => {
    const res = await request(app).get('/api/v1/profile/me');
    expect(res.status).toBe(401);
  });
});

// A minimal valid 1x1 PNG — real bytes, not a placeholder string, so multer/
// Supabase Storage genuinely process an image file.
const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
);

describe('Profile photo contract (Stage 5B correction — real photo id, no mocks)', () => {
  const email = uniqueTestEmail('profilePhoto');
  const password = 'TestPass123!';
  let token: string;

  beforeAll(async () => {
    const a = await registerAndLogin(email, password);
    token = a.token;
  });

  afterAll(async () => {
    await deleteTestUser(email);
  });

  it('POST /profile/photos/upload returns the full PhotoResponse, including a real id', async () => {
    const res = await request(app)
      .post('/api/v1/profile/photos/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', ONE_PIXEL_PNG, { filename: 'test.png', contentType: 'image/png' });

    expect(res.status).toBe(201);
    expect(typeof res.body.data.id).toBe('string');
    expect(res.body.data.id.length).toBeGreaterThan(0);
    expect(typeof res.body.data.url).toBe('string');
    expect(typeof res.body.data.thumbnailUrl).toBe('string');
    expect(res.body.data.isPrimary).toBe(true); // first photo is always primary
  });

  it('GET /profile/me exposes photos as PhotoResponse objects (not bare url strings)', async () => {
    const res = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.photos).toHaveLength(1);
    const photo = res.body.data.photos[0];
    expect(typeof photo.id).toBe('string');
    expect(typeof photo.url).toBe('string');
    expect(typeof photo.thumbnailUrl).toBe('string');
    expect(typeof photo.isPrimary).toBe('boolean');
  });

  it('a second uploaded photo is not primary by default', async () => {
    const res = await request(app)
      .post('/api/v1/profile/photos/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', ONE_PIXEL_PNG, { filename: 'test2.png', contentType: 'image/png' });
    expect(res.status).toBe(201);
    expect(res.body.data.isPrimary).toBe(false);
  });

  it('POST /profile/photos/:photoId/primary using the returned id sets the new primary', async () => {
    const me = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${token}`);
    const secondPhoto = me.body.data.photos.find((p: { isPrimary: boolean }) => !p.isPrimary);

    const res = await request(app)
      .post(`/api/v1/profile/photos/${secondPhoto.id}/primary`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    // Refetch confirms the state actually persisted, not just an in-memory response
    const after = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${token}`);
    const nowPrimary = after.body.data.photos.find((p: { id: string }) => p.id === secondPhoto.id);
    expect(nowPrimary.isPrimary).toBe(true);
  });

  it('DELETE /profile/photos/:photoId using the returned id removes it, confirmed on refetch', async () => {
    const before = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${token}`);
    expect(before.body.data.photos).toHaveLength(2);
    const toDelete = before.body.data.photos[0];

    const res = await request(app)
      .delete(`/api/v1/profile/photos/${toDelete.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const after = await request(app).get('/api/v1/profile/me').set('Authorization', `Bearer ${token}`);
    expect(after.body.data.photos).toHaveLength(1);
    expect(after.body.data.photos.find((p: { id: string }) => p.id === toDelete.id)).toBeUndefined();
  });
});
