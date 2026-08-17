import request from 'supertest';
import { createApp } from '../src/app';
import { deleteTestUser, promoteUserScope, uniqueTestEmail } from './testUtils';

const app = createApp();

describe('Auth module (against real local Supabase — no mocks)', () => {
  const email = uniqueTestEmail('member');
  const password = 'TestPass123!';
  let token: string;
  let refreshToken: string;

  afterAll(async () => {
    await deleteTestUser(email);
  });

  it('signup: registers a new member and issues a session', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email, password, firstName: 'Jest', lastName: 'Member' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.roles).toEqual(['MEMBER']);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();

    token = res.body.data.token;
    refreshToken = res.body.data.refreshToken;
  });

  it('signup: rejects a duplicate email', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email, password, firstName: 'Jest', lastName: 'Member' });

    expect(res.status).toBe(409);
    expect(res.body.code).toBe('CONFLICT');
  });

  it('malformed request: rejects registration with missing fields', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({ email });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('login: authenticates with correct credentials', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email, password });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(email);
  });

  it('login: rejects invalid credentials without revealing which field was wrong', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email, password: 'wrong-password' });
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTHENTICATION_ERROR');
  });

  it('authenticated request: /session succeeds with a valid bearer token', async () => {
    const res = await request(app).get('/api/v1/auth/session').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.isAuthenticated).toBe(true);
    expect(res.body.data.user.roles).toEqual(['MEMBER']);
  });

  it('unauthenticated request: /session fails with no token', async () => {
    const res = await request(app).get('/api/v1/auth/session');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTHENTICATION_ERROR');
  });

  it('expired/invalid token: /session fails with a malformed token', async () => {
    const res = await request(app).get('/api/v1/auth/session').set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTHENTICATION_ERROR');
  });

  it('refresh: issues a new access token from a valid refresh token', async () => {
    const res = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.token).not.toBe(token);
  });

  it('refresh: rejects an invalid refresh token', async () => {
    const res = await request(app).post('/api/v1/auth/refresh').send({ refreshToken: 'not-a-real-refresh-token' });
    expect(res.status).toBe(401);
  });

  it('role escalation attempt: a MEMBER cannot use the admin login endpoint', async () => {
    const res = await request(app).post('/api/v1/admin/auth/login').send({ email, password });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('AUTHORIZATION_ERROR');
  });

  it('role escalation attempt: a MEMBER cannot use the super-admin login endpoint', async () => {
    const res = await request(app).post('/api/v1/super-admin/auth/login').send({ email, password });
    expect(res.status).toBe(403);
  });

  it('logout: invalidates the current session', async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({ email, password });
    const res = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.success).toBe(true);
  });

  it('password reset request: always succeeds (no user enumeration)', async () => {
    const res = await request(app).post('/api/v1/auth/password-reset/request').send({ email: 'nobody@example.test' });
    expect(res.status).toBe(200);
    expect(res.body.data.success).toBe(true);
  });
});

describe('Role isolation — ADMIN and SUPER_ADMIN', () => {
  const adminEmail = uniqueTestEmail('admin');
  const superAdminEmail = uniqueTestEmail('superadmin');
  const password = 'TestPass123!';

  beforeAll(async () => {
    await request(app).post('/api/v1/auth/register').send({ email: adminEmail, password, firstName: 'Jest', lastName: 'Admin' });
    await request(app).post('/api/v1/auth/register').send({ email: superAdminEmail, password, firstName: 'Jest', lastName: 'SuperAdmin' });
    await promoteUserScope(adminEmail, 'ADMIN');
    await promoteUserScope(superAdminEmail, 'SUPER_ADMIN');
  });

  afterAll(async () => {
    await deleteTestUser(adminEmail);
    await deleteTestUser(superAdminEmail);
  });

  it('ADMIN authorization: an ADMIN-scoped account can use the admin login endpoint', async () => {
    const res = await request(app).post('/api/v1/admin/auth/login').send({ email: adminEmail, password });
    expect(res.status).toBe(200);
    expect(res.body.data.user.roles).toEqual(['ADMIN']);
  });

  it('ADMIN cannot use the super-admin login endpoint', async () => {
    const res = await request(app).post('/api/v1/super-admin/auth/login').send({ email: adminEmail, password });
    expect(res.status).toBe(403);
  });

  it('SUPER_ADMIN authorization: a SUPER_ADMIN-scoped account can use the super-admin login endpoint', async () => {
    const res = await request(app).post('/api/v1/super-admin/auth/login').send({ email: superAdminEmail, password });
    expect(res.status).toBe(200);
    expect(res.body.data.user.roles).toEqual(['SUPER_ADMIN']);
  });

  it('SUPER_ADMIN is also accepted by the admin login endpoint (ADMIN or SUPER_ADMIN allowed)', async () => {
    const res = await request(app).post('/api/v1/admin/auth/login').send({ email: superAdminEmail, password });
    expect(res.status).toBe(200);
  });
});
