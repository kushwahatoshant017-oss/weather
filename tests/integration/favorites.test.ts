import request from 'supertest';
import app from '@/app';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '@config/index';

let testPrisma: PrismaClient;
let accessToken: string;
let userId: string;

beforeAll(async () => {
  testPrisma = new PrismaClient();
  await testPrisma.$connect();

  const user = await testPrisma.user.create({
    data: {
      email: 'favorites-test@example.com',
      passwordHash: await bcrypt.hash('TestPass123!', 10),
      firstName: 'Favorites',
      lastName: 'Test',
      role: Role.USER,
      isEmailVerified: true,
    },
  });

  userId = user.id;

  accessToken = jwt.sign(
    { userId: user.id, email: user.email, role: user.role, permissions: [] },
    config.jwt.secret,
    { expiresIn: '15m', issuer: config.jwt.issuer }
  );
});

afterAll(async () => {
  await testPrisma.favoriteLocation.deleteMany({ where: { userId } });
  await testPrisma.user.deleteMany({ where: { email: 'favorites-test@example.com' } });
  await testPrisma.$disconnect();
});

describe('Favorites API - Integration', () => {
  let favoriteId: string;

  describe('POST /api/favorites', () => {
    it('should add a favorite location', async () => {
      const res = await request(app)
        .post('/api/favorites')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          latitude: 40.7128,
          longitude: -74.006,
          locationName: 'New York, NY',
          label: 'Home',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.latitude).toBe(40.7128);
      expect(res.body.data.longitude).toBe(-74.006);

      favoriteId = res.body.data.id;
    });

    it('should return 409 for duplicate location', async () => {
      const res = await request(app)
        .post('/api/favorites')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          latitude: 40.7128,
          longitude: -74.006,
          locationName: 'New York, NY',
          label: 'Home',
        })
        .expect(409);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 with invalid coordinates', async () => {
      const res = await request(app)
        .post('/api/favorites')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          latitude: 200,
          longitude: -74.006,
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/favorites', () => {
    it('should get all favorites', async () => {
      const res = await request(app)
        .get('/api/favorites')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('DELETE /api/favorites/:id', () => {
    it('should delete a favorite', async () => {
      const res = await request(app)
        .delete(`/api/favorites/${favoriteId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('should return 404 for non-existent favorite', async () => {
      const res = await request(app)
        .delete('/api/favorites/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
