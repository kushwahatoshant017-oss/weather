import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

interface Config {
  nodeEnv: string;
  port: number;
  host: string;
  database: {
    url: string;
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
  };
  redis: {
    url: string;
    host: string;
    port: number;
    password: string;
  };
  jwt: {
    secret: string;
    refreshSecret: string;
    expiresIn: string;
    refreshExpiresIn: string;
    issuer: string;
  };
  bcrypt: {
    saltRounds: number;
  };
  google: {
    clientId: string;
    clientSecret: string;
    callbackUrl: string;
  };
  smtp: {
    host: string;
    port: number;
    user: string;
    pass: string;
    from: string;
  };
  weather: {
    openweathermapApiKey: string;
    weatherapiKey: string;
    openMeteoBaseUrl: string;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };
  cors: {
    origin: string;
  };
  logging: {
    level: string;
    filePath: string;
  };
  swagger: {
    enabled: boolean;
    path: string;
  };
  cookieSecret: string;
  encryption: {
    key: string;
  };
}

function requireEnv(name: string, value: string | undefined, defaultValue?: string): string {
  if (value && value !== defaultValue) return value;
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required environment variable: ${name}. Set it in .env or environment secrets.`);
  }
  return value || defaultValue || '';
}

const isProduction = process.env.NODE_ENV === 'production';

const config: Config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  host: process.env.HOST || 'localhost',
  database: {
    url: requireEnv('DATABASE_URL', process.env.DATABASE_URL) + (isProduction && !process.env.DATABASE_URL?.includes('sslmode') ? '?sslmode=require' : ''),
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    name: process.env.DATABASE_NAME || 'weathersphere',
    user: process.env.DATABASE_USER || 'weathersphere',
    password: process.env.DATABASE_PASSWORD || 'weathersphere123',
  },
  redis: {
    url: requireEnv('REDIS_URL', process.env.REDIS_URL),
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || '',
  },
  jwt: {
    secret: requireEnv('JWT_SECRET', process.env.JWT_SECRET, 'default-jwt-secret-change-in-production'),
    refreshSecret: requireEnv('JWT_REFRESH_SECRET', process.env.JWT_REFRESH_SECRET, 'default-refresh-secret-change-in-production'),
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    issuer: process.env.JWT_ISSUER || 'WeatherSphere',
  },
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/api/auth/google/callback',
  },
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@weathersphere.com',
  },
  weather: {
    openweathermapApiKey: process.env.OPENWEATHERMAP_API_KEY || '',
    weatherapiKey: process.env.WEATHERAPI_KEY || '',
    openMeteoBaseUrl: process.env.OPEN_METEO_BASE_URL || 'https://api.open-meteo.com/v1',
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'debug',
    filePath: process.env.LOG_FILE_PATH || 'logs/app.log',
  },
  swagger: {
    enabled: process.env.SWAGGER_ENABLED === 'true',
    path: process.env.SWAGGER_PATH || '/api/docs',
  },
  cookieSecret: requireEnv('COOKIE_SECRET', process.env.COOKIE_SECRET, 'default-cookie-secret'),
  encryption: {
    key: requireEnv('ENCRYPTION_KEY', process.env.ENCRYPTION_KEY, 'default-encryption-key-32chars'),
  },
};

export default config;
