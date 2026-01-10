import { Controller, Get, Post, Delete, Route, Body, Path, SuccessResponse, Tags } from 'tsoa';
import { WaitlistService } from '../modules/waitlist/waitlist.service';
import { RestaurantService } from '../modules/restaurant/restaurant.service';
import { WaitlistEntry } from '../modules/waitlist/waitlist.entity';
import { CreateWaitlistDTO } from '../dto';
import { NotFoundError } from '../middleware/error-handler';

@Route('restaurants/{restaurantId}/waitlist')
@Tags('Waitlist')
export class WaitlistTsoaController extends Controller {
  private service = new WaitlistService();
  private restaurantService = new RestaurantService();

  @Post()
  @SuccessResponse(201, 'Created')
  async join(@Path() restaurantId: string, @Body() body: CreateWaitlistDTO): Promise<WaitlistEntry> {
    const restaurant = await this.restaurantService.getById(restaurantId);
    if (!restaurant) throw new NotFoundError('Restaurant');
    this.setStatus(201);
    return this.service.join(restaurantId, body);
  }

  @Get('{entryId}')
  async getEntry(@Path() restaurantId: string, @Path() entryId: string): Promise<WaitlistEntry> {
    const entry = await this.service.getStatus(entryId);
    if (!entry) throw new NotFoundError('Waitlist entry');
    return entry;
  }

  @Delete('{entryId}')
  @SuccessResponse(204, 'No Content')
  async remove(@Path() restaurantId: string, @Path() entryId: string): Promise<void> {
    const entry = await this.service.getStatus(entryId);
    if (!entry) throw new NotFoundError('Waitlist entry');
    await this.service.remove(entryId);
    this.setStatus(204);
  }
}
