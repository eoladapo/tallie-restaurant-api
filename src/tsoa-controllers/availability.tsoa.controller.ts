import { Controller, Get, Route, Path, Query, Tags } from 'tsoa';
import { AvailabilityService } from '../services/availability.service';
import { CacheService } from '../services/cache.service';
import { AvailabilityResult } from '../dto';

@Route('restaurants/{restaurantId}/availability')
@Tags('Availability')
export class AvailabilityTsoaController extends Controller {
  private service = new AvailabilityService();
  private cache = new CacheService();

  @Get()
  async check(
    @Path() restaurantId: string,
    @Query() date: string,
    @Query() time: string,
    @Query() party_size: number,
    @Query() duration?: number
  ): Promise<AvailabilityResult> {
    const dur = duration || 90;
    const cached = await this.cache.getAvailability(restaurantId, date, time, party_size, dur);
    if (cached) return cached;

    const result = await this.service.check(restaurantId, date, time, party_size, dur);
    await this.cache.setAvailability(restaurantId, date, time, party_size, dur, result);
    return result;
  }
}
