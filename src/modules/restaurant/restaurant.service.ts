import { Restaurant } from './restaurant.entity';
import { RestaurantRepository } from './restaurant.repository';
import { CreateRestaurantDTO } from '../../dto';
import { ValidationError } from '../../middleware/error-handler';
import { isValidTimeFormat } from '../../utils/time';

export class RestaurantService {
  private repository: RestaurantRepository;

  constructor() {
    this.repository = new RestaurantRepository();
  }

  async create(data: CreateRestaurantDTO): Promise<Restaurant> {
    if (!isValidTimeFormat(data.opening_time) || !isValidTimeFormat(data.closing_time)) {
      throw new ValidationError('Invalid time format. Use HH:mm');
    }
    return this.repository.create(data);
  }

  async getById(id: string): Promise<Restaurant | null> {
    return this.repository.findById(id);
  }

  async getWithTables(id: string): Promise<Restaurant | null> {
    return this.repository.findWithTables(id);
  }
}
