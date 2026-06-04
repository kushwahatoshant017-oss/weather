import app from './app';
import config from '@config/index';
import logger from '@utils/logger';
import { connectDatabase, disconnectDatabase, isDatabaseConnected } from '@database/client';
import redisClient from '@database/redis';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { sessionRepository } from '@repositories/session.repository';
import prisma from '@database/client';

function startCleanupJobs(): void {
  if (!isDatabaseConnected()) {
    logger.info('Skipping cleanup jobs — database not available');
    return;
  }

  const RUN_INTERVAL = 60 * 60 * 1000;

  async function cleanupExpiredRecords(): Promise<void> {
    try {
      const deletedSessions = await sessionRepository.cleanExpired();
      const { count: deletedPrt } = await prisma.passwordResetToken.deleteMany({
        where: { expiresAt: { lt: new Date() } },
      });
      const { count: deletedEvt } = await prisma.emailVerificationToken.deleteMany({
        where: { expiresAt: { lt: new Date() } },
      });
      if (deletedSessions > 0 || deletedPrt > 0 || deletedEvt > 0) {
        logger.info('Cleanup completed', { deletedSessions, deletedPasswordTokens: deletedPrt, deletedEmailTokens: deletedEvt });
      }
    } catch (error) {
      logger.error('Cleanup job failed', { error: (error as Error).message });
    }
  }

  cleanupExpiredRecords();
  setInterval(cleanupExpiredRecords, RUN_INTERVAL);
}

async function bootstrap(): Promise<void> {
  try {
    await connectDatabase();

    const redisConnected = await redisClient.connect();
    if (redisConnected) {
      logger.info('Redis connected successfully');
    } else {
      logger.warn('Redis unavailable — caching disabled, app continues without cache');
    }

    const httpServer = createServer(app);

    const io = new SocketIOServer(httpServer, {
      cors: {
        origin: config.cors.origin,
        credentials: true,
      },
      pingTimeout: 60000,
      pingInterval: 25000,
    });

    io.on('connection', (socket) => {
      logger.info(`Socket connected: ${socket.id}`);

      socket.on('subscribe:weather', (data: { lat: number; lon: number }) => {
        const room = `weather:${data.lat}:${data.lon}`;
        socket.join(room);
        logger.debug(`Socket ${socket.id} subscribed to ${room}`);
      });

      socket.on('unsubscribe:weather', (data: { lat: number; lon: number }) => {
        const room = `weather:${data.lat}:${data.lon}`;
        socket.leave(room);
      });

      socket.on('subscribe:alerts', (userId: string) => {
        socket.join(`alerts:${userId}`);
      });

      socket.on('disconnect', () => {
        logger.info(`Socket disconnected: ${socket.id}`);
      });
    });

    app.set('io', io);

    startCleanupJobs();

    httpServer.listen(config.port, config.host, () => {
      const dbStatus = isDatabaseConnected() ? 'connected' : 'unavailable';
      const redisStatus = redisConnected ? 'connected' : 'unavailable';
      logger.info(`WeatherSphere API running on http://${config.host}:${config.port}`);
      logger.info(`Environment: ${config.nodeEnv} | DB: ${dbStatus} | Redis: ${redisStatus}`);
      logger.info(`Swagger docs: http://${config.host}:${config.port}${config.swagger.path}`);
    });

    const shutdown = async (signal: string): Promise<void> => {
      logger.info(`${signal} received. Shutting down gracefully...`);
      httpServer.close(async () => {
        io.close();
        await redisClient.disconnect();
        await disconnectDatabase();
        process.exit(0);
      });
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 30000).unref();
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (reason: unknown) => {
      logger.error('Unhandled Rejection', { reason: reason instanceof Error ? reason.message : String(reason) });
    });

    process.on('uncaughtException', (error: Error) => {
      logger.error('Uncaught Exception', { message: error.message, stack: error.stack });
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start server', { error: error instanceof Error ? error.message : error });
    process.exit(1);
  }
}

bootstrap();
