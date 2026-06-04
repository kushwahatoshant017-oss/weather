import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import config from '@config/index';
import { swaggerSpec } from '@docs/swagger';
import routes, { v1Router } from '@routes/index';
import { errorHandler, notFoundHandler } from '@middleware/errorHandler';
import { globalRateLimiter } from '@middleware/rateLimiter';
import { csrfProtection, setCsrfCookie } from '@middleware/csrf';
import { cookieTokenParser } from '@middleware/cookieToken';
import logger from '@utils/logger';

const app: Express = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https://cdn.weatherapi.com'],
      connectSrc: ["'self'", 'https://api.open-meteo.com', 'https://api.weatherapi.com', 'https://api.openweathermap.org'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: { policy: 'same-origin' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  exposedHeaders: ['X-RateLimit-Remaining', 'X-RateLimit-Reset'],
}));
app.use(compression());
app.use(cookieParser(config.cookieSecret));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (config.nodeEnv !== 'test') {
  app.use(morgan('combined', {
    stream: { write: (message: string) => logger.http(message.trim()) },
  }));
}

app.use(globalRateLimiter);
app.use(cookieTokenParser);

if (config.swagger.enabled) {
  app.use(config.swagger.path, swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'WeatherSphere API Documentation',
  }));
  logger.info(`Swagger docs available at ${config.swagger.path}`);
}

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'WeatherSphere API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/api/csrf-token', (req: Request, res: Response) => {
  setCsrfCookie(req, res);
  res.json({ success: true, message: 'CSRF token set' });
});

app.use('/api', csrfProtection, routes);
app.use('/api', v1Router);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
