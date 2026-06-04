import Redis from 'ioredis';
import config from '@config/index';
import logger from '@utils/logger';

class RedisClient {
  private client: Redis;
  private isConnected = false;
  private connecting = false;
  private maxRetryAttempts = 3;
  private retryAttempts = 0;
  private operationTimeoutMs = 3000;

  constructor() {
    this.client = new Redis({
      host: config.redis.host,
      port: config.redis.port,
      password: config.redis.password || undefined,
      retryStrategy: (times: number) => {
        this.retryAttempts = times;
        if (times > this.maxRetryAttempts) {
          logger.warn('Redis unavailable — operating without cache');
          return null;
        }
        const delay = Math.min(times * 200, 2000);
        if (times === 1) logger.warn('Redis not available — operating without cache');
        return delay;
      },
      maxRetriesPerRequest: 1,
      enableReadyCheck: true,
      lazyConnect: true,
      keepAlive: 60000,
      connectTimeout: 10000,
      commandTimeout: this.operationTimeoutMs,
      reconnectOnError: (err) => {
        const targetError = 'READONLY';
        if (err.message.includes(targetError)) {
          return true;
        }
        return false;
      },
      keyPrefix: 'ws:',
    });

    this.client.on('connect', () => {
      this.isConnected = true;
      this.connecting = false;
      this.retryAttempts = 0;
      logger.info('Redis connected successfully');
    });

    this.client.on('ready', () => {
      this.isConnected = true;
      this.connecting = false;
    });

    this.client.on('error', () => {
      // Suppressed — retryStrategy handles reconnection logging
    });

    this.client.on('close', () => {
      this.isConnected = false;
    });

    this.client.on('reconnecting', () => {
      if (this.retryAttempts === 1) {
        logger.warn('Redis reconnecting — check if Redis server is running');
      }
    });

    this.client.on('end', () => {
      this.isConnected = false;
      this.connecting = false;
    });
  }

  get clientInstance(): Redis {
    return this.client;
  }

  get connected(): boolean {
    return this.isConnected;
  }

  private dateReviver(_key: string, value: unknown): unknown {
    if (typeof value === 'string') {
      const isoDateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
      if (isoDateRegex.test(value)) {
        const parsed = new Date(value);
        if (!isNaN(parsed.getTime())) return parsed;
      }
    }
    return value;
  }

  async get<T = string>(key: string): Promise<T | null> {
    try {
      const value = await this.client.get(key);
      if (value) {
        return JSON.parse(value, this.dateReviver) as T;
      }
      return null;
    } catch (error) {
      logger.debug('Redis get failed (non-fatal)', { key, error: (error as Error).message });
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<boolean> {
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, serialized);
      } else {
        await this.client.set(key, serialized);
      }
      return true;
    } catch (error) {
      logger.debug('Redis set failed (non-fatal)', { key, error: (error as Error).message });
      return false;
    }
  }

  async mget<T = string>(keys: string[]): Promise<(T | null)[]> {
    try {
      if (keys.length === 0) return [];
      const values = await this.client.mget(...keys);
      return values.map((v) => (v ? (JSON.parse(v, this.dateReviver) as T) : null));
    } catch (error) {
      logger.debug('Redis mget failed (non-fatal)', { error: (error as Error).message });
      return keys.map(() => null);
    }
  }

  async del(key: string): Promise<boolean> {
    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      logger.debug('Redis del failed (non-fatal)', { key, error: (error as Error).message });
      return false;
    }
  }

  async delPattern(pattern: string): Promise<boolean> {
    try {
      const stream = this.client.scanStream({ match: pattern, count: 100 });
      const pipeline = this.client.pipeline();
      let batchCount = 0;
      for await (const keys of stream) {
        if (keys.length > 0) {
          pipeline.del(...keys);
          batchCount += keys.length;
        }
      }
      if (batchCount > 0) {
        await pipeline.exec();
      }
      return true;
    } catch (error) {
      logger.debug('Redis delPattern failed (non-fatal)', { pattern, error: (error as Error).message });
      return false;
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch {
      return false;
    }
  }

  async expire(key: string, seconds: number): Promise<boolean> {
    try {
      await this.client.expire(key, seconds);
      return true;
    } catch {
      return false;
    }
  }

  async ttl(key: string): Promise<number> {
    try {
      return await this.client.ttl(key);
    } catch {
      return -2;
    }
  }

  async connect(): Promise<boolean> {
    if (this.isConnected || this.connecting) {
      return this.isConnected;
    }
    this.connecting = true;
    try {
      await this.client.connect();
      return true;
    } catch {
      logger.warn('Redis is not available — operating without cache');
      this.connecting = false;
      return false;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.client.quit();
      logger.info('Redis disconnected');
    } catch (error) {
      logger.error('Redis disconnect error', { error: (error as Error).message });
    }
  }

  async flushCache(pattern?: string): Promise<boolean> {
    if (pattern) {
      return this.delPattern(pattern);
    }
    try {
      await this.client.flushdb();
      return true;
    } catch (error) {
      logger.error('Redis flush error', { error: (error as Error).message });
      return false;
    }
  }
}

export const redisClient = new RedisClient();
export default redisClient;
