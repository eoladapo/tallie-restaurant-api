import { Restaurant } from './restaurant.entity';
import { RestaurantRepository } from './restaurant.repository';
import { CreateRestaurantDTO } from '../../dto';
import { ValidationError } from '../../middleware/error-handler';

export class RestaurantService {
  private repository: RestaurantRepository;

  constructor() {
    this.repository = new RestaurantRepository();
  }

  private validateTimeFormat(time: string): boolean {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  }

  async create(data: CreateRestaurantDTO): Promise<Restaurant> {
    if (!this.validateTimeFormat(data.opening_time) || !this.validateTimeFormat(data.closing_time)) {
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
