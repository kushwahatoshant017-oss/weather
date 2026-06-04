import { PrismaClient } from '@prisma/client';
import logger from '@utils/logger';
import config from '@config/index';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

const isDev = config.nodeEnv === 'development';

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: isDev
      ? [
          { level: 'query', emit: 'event' },
          { level: 'error', emit: 'stdout' },
          { level: 'info', emit: 'stdout' },
          { level: 'warn', emit: 'stdout' },
        ]
      : [{ level: 'error', emit: 'stdout' }, { level: 'warn', emit: 'stdout' }],
  });

if (isDev) {
  globalForPrisma.prisma = prisma;
}

if (isDev) {
  prisma.$on('query' as never, (e: { query: string; params: string; duration: number }) => {
    logger.debug(`Query: ${e.query}`, {
      params: e.params,
      duration: `${e.duration}ms`,
    });
  });
}

let dbConnected = false;

export function isDatabaseConnected(): boolean {
  return dbConnected;
}

export async function connectDatabase(): Promise<void> {
  try {
    await prisma.$connect();
    dbConnected = true;
    logger.info('Database connected successfully');
  } catch {
    dbConnected = false;
    logger.warn('Database unavailable — auth/favorites/alerts will not work. Only weather/AQI endpoints available.');
  }
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await prisma.$disconnect();
    logger.info('Database disconnected successfully');
  } catch (error) {
    logger.error('Failed to disconnect database', { error });
  }
}

export default prisma;
