import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { store } from '../src/lib/store.js';

const app = createApp();

beforeAll(async () => {
  process.env.DATA_FILE = 'data/test-db.json';
  await store.reset();
});

describe('API integration', () => {
  let token = '';

  it('health check responds', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('signs up a new user', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'jane@example.com', password: 'hunter2', name: 'Jane' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    token = res.body.token;
  });

  it('rejects unauthenticated mood creation', async () => {
    const res = await request(app).post('/api/moods').send({ mood: 3 });
    expect(res.status).toBe(401);
  });

  it('creates and lists mood entries', async () => {
    const create = await request(app)
      .post('/api/moods')
      .set('Authorization', `Bearer ${token}`)
      .send({ mood: 2, note: 'rough day' });
    expect(create.status).toBe(201);

    const list = await request(app)
      .get('/api/moods')
      .set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.moods.length).toBe(1);
  });

  it('returns personalised recommendations', async () => {
    const res = await request(app)
      .get('/api/recommendations')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(res.body).toHaveProperty('moodTrend');
  });

  it('serves the meditation catalog publicly', async () => {
    const res = await request(app).get('/api/meditations');
    expect(res.status).toBe(200);
    expect(res.body.meditations.length).toBeGreaterThan(0);
  });
});
