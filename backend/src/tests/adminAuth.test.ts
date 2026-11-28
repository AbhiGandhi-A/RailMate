import request from 'supertest';
import app from '../index';

describe('Admin Authentication & Security Middleware Tests', () => {
  let adminToken = '';

  test('Rejects admin login with invalid password', async () => {
    const res = await request(app)
      .post('/api/v1/admin/login')
      .send({ username: 'admin', password: 'RailMateAdmin2026!' + 'wrong' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('Authenticates admin with valid credentials and issues JWT token', async () => {
    const res = await request(app)
      .post('/api/v1/admin/login')
      .send({ username: 'admin', password: 'RailMateAdmin2026!' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    adminToken = res.body.data.token;
  });

  test('Blocks access to protected admin dashboard without JWT token', async () => {
    const res = await request(app).get('/api/v1/admin/dashboard');
    expect(res.status).toBe(401);
  });

  test('Grants access to protected dashboard with valid JWT token', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.providerCards.length).toBe(5);
  });

  test('Masks raw API keys in dashboard response payload', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    const cards = res.body.data.providerCards;
    cards.forEach((c: any) => {
      if (c.maskedKey && c.maskedKey !== 'NOT CONFIGURED') {
        expect(c.maskedKey).toContain('****');
      }
    });
  });
});
