import redisClient from '@database/redis';
import logger from '@utils/logger';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 15;
const FAILED_ATTEMPT_TTL_SECONDS = LOCKOUT_DURATION_MINUTES * 60;
const WINDOW_TTL_SECONDS = 60 * 60;

export class LockoutService {
  private prefix = 'lockout:';

  private key(identifier: string): string {
    return `${this.prefix}${identifier}`;
  }

  private attemptKey(identifier: string): string {
    return `${this.prefix}attempts:${identifier}`;
  }

  async isLocked(identifier: string): Promise<boolean> {
    try {
      const locked = await redisClient.get(this.key(identifier));
      return locked !== null;
    } catch {
      return false;
    }
  }

  async recordFailedAttempt(identifier: string): Promise<void> {
    try {
      const key = this.attemptKey(identifier);
      const attempts = await redisClient.get<number>(key);
      const current = (attempts ?? 0) + 1;
      await redisClient.set(key, current, WINDOW_TTL_SECONDS);

      if (current >= MAX_FAILED_ATTEMPTS) {
        await redisClient.set(this.key(identifier), 'locked', FAILED_ATTEMPT_TTL_SECONDS);
        logger.warn('Account locked due to failed attempts', { identifier });
      }
    } catch (error) {
      logger.error('Lockout service error', { error });
    }
  }

  async resetFailedAttempts(identifier: string): Promise<void> {
    try {
      await redisClient.del(this.key(identifier));
      await redisClient.del(this.attemptKey(identifier));
    } catch {
      // Non-critical
    }
  }
}

export const lockoutService = new LockoutService();
