import { Controller, Get, Post, Route, Body, Path, SuccessResponse, Tags } from 'tsoa';
import { TableService } from '../modules/table/table.service';
import { RestaurantService } from '../modules/restaurant/restaurant.service';
import { Table } from '../modules/table/table.entity';
import { CreateTableDTO } from '../dto';
import { NotFoundError } from '../middleware/error-handler';

@Route('restaurants/{restaurantId}/tables')
@Tags('Tables')
export class TableTsoaController extends Controller {
  private service = new TableService();
  private restaurantService = new RestaurantService();

  @Post()
  @SuccessResponse(201, 'Created')
  async create(@Path() restaurantId: string, @Body() body: CreateTableDTO): Promise<Table> {
    const restaurant = await this.restaurantService.getById(restaurantId);
    if (!restaurant) throw new NotFoundError('Restaurant');
    this.setStatus(201);
    return this.service.create(restaurantId, body);
  }

  @Get()
  async getByRestaurant(@Path() restaurantId: string): Promise<Table[]> {
    const restaurant = await this.restaurantService.getById(restaurantId);
    if (!restaurant) throw new NotFoundError('Restaurant');
    return this.service.getByRestaurant(restaurantId);
  }
}
