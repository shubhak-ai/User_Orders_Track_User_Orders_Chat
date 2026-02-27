import Redis from 'ioredis';
import { config } from '../../config';
import { logger } from '../utils/logger';

/** Singleton Redis client with graceful degradation */
let redisClient: Redis | null = null;
let connectionFailed = false;

export function getRedisClient(): Redis | null {
  if (connectionFailed) return null;

  if (!redisClient) {
    try {
      redisClient = new Redis({
        host: config.redis.host,
        port: config.redis.port,
        password: config.redis.password,
        keyPrefix: config.redis.keyPrefix,
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
          if (times > 5) {
            logger.warn('Redis retry limit reached, degrading gracefully');
            connectionFailed = true;
            return null; // Stop retrying
          }
          return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
      });

      redisClient.on('error', (err) => {
        logger.warn('Redis connection error', { error: err.message });
      });

      redisClient.on('connect', () => {
        logger.info('Redis connected');
        connectionFailed = false;
      });

      redisClient.connect().catch(() => {
        connectionFailed = true;
      });
    } catch {
      connectionFailed = true;
      return null;
    }
  }

  return redisClient;
}

/** Get a value from Redis, returns null on any failure */
export async function redisGet(key: string): Promise<string | null> {
  try {
    const client = getRedisClient();
    if (!client) return null;
    return await client.get(key);
  } catch {
    return null;
  }
}

/** Set a value in Redis with TTL, silent on failure */
export async function redisSet(
  key: string,
  value: string,
  ttlSeconds: number
): Promise<void> {
  try {
    const client = getRedisClient();
    if (!client) return;
    await client.setex(key, ttlSeconds, value);
  } catch {
    // Graceful degradation — Redis is a cache, not critical path
  }
}

/** Delete a key from Redis, silent on failure */
export async function redisDel(key: string): Promise<void> {
  try {
    const client = getRedisClient();
    if (!client) return;
    await client.del(key);
  } catch {
    // Silent
  }
}
