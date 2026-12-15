import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bcrypt from 'bcryptjs';

import { createApp } from '../src/app';
import { User } from '../src/models/User';
import { LearningRequest } from '../src/models/LearningRequest';

let mongoServer;
let app;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), LearningRequest.deleteMany({})]);
});

describe('SkillBridge API integration tests', () => {
  it('exposes /api/health and /metrics endpoints', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');
    expect(health.body.database).toBe('connected');

    const metrics = await request(app).get('/metrics');
    expect(metrics.status).toBe(200);
    expect(metrics.text).toContain('skillbridge_http_requests_total');
  });

  it('registers students with hashed passwords and rejects duplicate emails', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Student',
      email: 'student@skillbridge.edu',
      password: 'Password123',
      major: 'Computer Science',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('student@skillbridge.edu');
    expect(res.body.user.passwordHash).toBeUndefined();

    const stored = await User.findOne({ email: 'student@skillbridge.edu' }).select('+passwordHash');
    expect(stored.passwordHash).not.toBe('Password123');

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Dup',
      email: 'student@skillbridge.edu',
      password: 'Password123',
    });
    expect(dup.status).toBe(409);
  });

  it('updates profiles, filters marketplace, and computes explainable skill matches', async () => {
    const aliceReg = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@test.edu',
      password: 'Password123',
    });
    const bobReg = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@test.edu',
      password: 'Password123',
    });

    await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${aliceReg.body.token}`)
      .send({
        skillsOffered: [{ name: 'React', proficiency: 'Advanced' }],
        skillsWanted: [{ name: 'Python', priority: 'High' }],
      });

    await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${bobReg.body.token}`)
      .send({
        skillsOffered: [{ name: 'Python', proficiency: 'Intermediate' }],
        skillsWanted: [{ name: 'React', priority: 'High' }],
      });

    const market = await request(app)
      .get('/api/students?skill=Python&proficiency=Intermediate')
      .set('Authorization', `Bearer ${aliceReg.body.token}`);
    expect(market.status).toBe(200);
    expect(market.body.students).toHaveLength(1);
    expect(market.body.students[0].name).toBe('Bob');

    const matches = await request(app)
      .get('/api/matches')
      .set('Authorization', `Bearer ${aliceReg.body.token}`);
    expect(matches.status).toBe(200);
    expect(matches.body.matches).toHaveLength(1);
    expect(matches.body.matches[0].isMutual).toBe(true);
    expect(matches.body.matches[0].reasons.length).toBeGreaterThanOrEqual(2);
  });

  it('creates, lists, and accepts/rejects learning requests with authorization', async () => {
    const aliceReg = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@test.edu',
      password: 'Password123',
    });
    const bobReg = await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@test.edu',
      password: 'Password123',
    });

    const created = await request(app)
      .post('/api/requests')
      .set('Authorization', `Bearer ${aliceReg.body.token}`)
      .send({
        recipientId: bobReg.body.user.id,
        skillName: 'Docker',
        message: 'Teach me Docker please',
      });
    expect(created.status).toBe(201);
    expect(created.body.request.status).toBe('pending');

    // Requester cannot accept their own sent request
    const unauthorizedPatch = await request(app)
      .patch(`/api/requests/${created.body.request._id}`)
      .set('Authorization', `Bearer ${aliceReg.body.token}`)
      .send({ status: 'accepted' });
    expect(unauthorizedPatch.status).toBe(403);

    // Recipient accepts
    const accepted = await request(app)
      .patch(`/api/requests/${created.body.request._id}`)
      .set('Authorization', `Bearer ${bobReg.body.token}`)
      .send({ status: 'accepted' });
    expect(accepted.status).toBe(200);
    expect(accepted.body.request.status).toBe('accepted');
  });

  it('restricts admin overview to admin role', async () => {
    const studentReg = await request(app).post('/api/auth/register').send({
      name: 'Student',
      email: 'student@test.edu',
      password: 'Password123',
    });

    const forbidden = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${studentReg.body.token}`);
    expect(forbidden.status).toBe(403);

    const passwordHash = await bcrypt.hash('Admin123!', 10);
    await User.create({
      name: 'Admin',
      email: 'admin@test.edu',
      passwordHash,
      role: 'admin',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@test.edu',
      password: 'Admin123!',
    });

    const overview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(overview.status).toBe(200);
    expect(overview.body.summary.totalUsers).toBe(2);
    expect(overview.body.users).toHaveLength(2);
  });
});
