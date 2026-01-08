import { createClient } from 'redis';
import { config } from './env';
import { logger } from './logger';

export const redisClient = createClient({
  url: config.redisUrl,
});

redisClient.on('error', (err) => {
  logger.warn('Redis error:', err.message);
});

export async function isRedisHealthy(): Promise<boolean> {
  try {
    await redisClient.ping();
    return true;
  } catch {
    return false;
  }
}
