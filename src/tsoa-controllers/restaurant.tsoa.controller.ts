import { Controller, Get, Post, Route, Body, Path, SuccessResponse, Tags } from 'tsoa';
import { RestaurantService } from '../modules/restaurant/restaurant.service';
import { Restaurant } from '../modules/restaurant/restaurant.entity';
import { CreateRestaurantDTO } from '../dto';
import { NotFoundError } from '../middleware/error-handler';

@Route('restaurants')
@Tags('Restaurants')
export class RestaurantTsoaController extends Controller {
  private service = new RestaurantService();

  @Post()
  @SuccessResponse(201, 'Created')
  async create(@Body() body: CreateRestaurantDTO): Promise<Restaurant> {
    this.setStatus(201);
    return this.service.create(body);
  }

  @Get('{id}')
  async getById(@Path() id: string): Promise<Restaurant> {
    const restaurant = await this.service.getWithTables(id);
    if (!restaurant) throw new NotFoundError('Restaurant');
    return restaurant;
  }
}
