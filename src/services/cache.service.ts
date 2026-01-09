import { redisClient, isRedisHealthy } from '../config/redis';
import { AvailabilityResult } from '../dto';

export class CacheService {
  private defaultTtl = 300;

  private buildKey(restaurantId: string, date: string, time: string, partySize: number, duration: number): string {
    return `availability:${restaurantId}:${date}:${time}:${partySize}:${duration}`;
  }

  async getAvailability(restaurantId: string, date: string, time: string, partySize: number, duration: number): Promise<AvailabilityResult | null> {
    if (!(await isRedisHealthy())) return null;
    const data = await redisClient.get(this.buildKey(restaurantId, date, time, partySize, duration));
    return data ? JSON.parse(data) : null;
  }

  async setAvailability(restaurantId: string, date: string, time: string, partySize: number, duration: number, result: AvailabilityResult, ttl = this.defaultTtl): Promise<void> {
    if (!(await isRedisHealthy())) return;
    await redisClient.setEx(this.buildKey(restaurantId, date, time, partySize, duration), ttl, JSON.stringify(result));
  }

  async invalidate(restaurantId: string, date: string): Promise<void> {
    if (!(await isRedisHealthy())) return;
    const keys = await redisClient.keys(`availability:${restaurantId}:${date}:*`);
    if (keys.length > 0) await redisClient.del(keys);
  }
}
