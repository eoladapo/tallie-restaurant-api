import { Request, Response, NextFunction } from 'express';
import { AvailabilityService } from './availability.service';
import { CacheService } from './cache.service';

const service = new AvailabilityService();
const cache = new CacheService();

export async function checkAvailability(req: Request, res: Response, next: NextFunction) {
  try {
    const { date, time, party_size, duration } = req.query;
    const restaurantId = req.params.id;
    const partySize = Number(party_size);
    const dur = duration ? Number(duration) : 90;

    const cached = await cache.getAvailability(restaurantId, date as string, time as string, partySize, dur);
    if (cached) return res.json(cached);

    const result = await service.check(restaurantId, date as string, time as string, partySize, dur);
    await cache.setAvailability(restaurantId, date as string, time as string, partySize, dur, result);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
