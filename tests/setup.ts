import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.BCRYPT_SALT_ROUNDS = '10';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://weathersphere:weathersphere123@localhost:5432/weathersphere_test';
process.env.REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
process.env.OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1';
process.env.COOKIE_SECRET = 'test-cookie-secret-at-least-32-characters-long!!';

jest.setTimeout(30000);
