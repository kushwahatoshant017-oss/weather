import request from 'supertest';
import app from '@/app';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '@config/index';

let testPrisma: PrismaClient;
let accessToken: string;

beforeAll(async () => {
  testPrisma = new PrismaClient();
  await testPrisma.$connect();

  const user = await testPrisma.user.create({
    data: {
      email: 'weather-test@example.com',
      passwordHash: await bcrypt.hash('TestPass123!', 10),
      firstName: 'Weather',
      lastName: 'Test',
      role: Role.USER,
      isEmailVerified: true,
    },
  });

  accessToken = jwt.sign(
    { userId: user.id, email: user.email, role: user.role, permissions: [] },
    config.jwt.secret,
    { expiresIn: '15m', issuer: config.jwt.issuer }
  );
});

afterAll(async () => {
  await testPrisma.user.deleteMany({ where: { email: 'weather-test@example.com' } });
  await testPrisma.$disconnect();
});

describe('Weather API - Integration', () => {
  describe('GET /api/weather/current', () => {
    it('should return current weather with valid coordinates', async () => {
      const res = await request(app)
        .get('/api/weather/current')
        .query({ lat: 40.7128, lon: -74.006, units: 'metric' })
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
    });

    it('should return 400 with invalid latitude', async () => {
      const res = await request(app)
        .get('/api/weather/current')
        .query({ lat: 100, lon: -74.006 })
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 without coordinates', async () => {
      const res = await request(app)
        .get('/api/weather/current')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/weather/hourly', () => {
    it('should return hourly forecast', async () => {
      const res = await request(app)
        .get('/api/weather/hourly')
        .query({ lat: 40.7128, lon: -74.006, hours: 24 })
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/weather/daily', () => {
    it('should return daily forecast', async () => {
      const res = await request(app)
        .get('/api/weather/daily')
        .query({ lat: 40.7128, lon: -74.006, days: 7 })
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/weather/history', () => {
    it('should return 400 for date range > 30 days', async () => {
      const res = await request(app)
        .get('/api/weather/history')
        .query({
          lat: 40.7128,
          lon: -74.006,
          startDate: '2024-01-01',
          endDate: '2024-03-01',
        })
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 without dates', async () => {
      const res = await request(app)
        .get('/api/weather/history')
        .query({ lat: 40.7128, lon: -74.006 })
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });
});
