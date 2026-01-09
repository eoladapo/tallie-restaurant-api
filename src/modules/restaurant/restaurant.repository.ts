import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/data-source';
import { Restaurant } from './restaurant.entity';
import { CreateRestaurantDTO } from '../../dto';

export class RestaurantRepository {
  private repo: Repository<Restaurant>;

  constructor() {
    this.repo = AppDataSource.getRepository(Restaurant);
  }

  async create(data: CreateRestaurantDTO): Promise<Restaurant> {
    const restaurant = this.repo.create({
      ...data,
      peak_hours_start: data.peak_hours_start || null,
      peak_hours_end: data.peak_hours_end || null,
      peak_hours_max_duration: data.peak_hours_max_duration || null,
    });
    return this.repo.save(restaurant);
  }

  async findById(id: string): Promise<Restaurant | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findWithTables(id: string): Promise<Restaurant | null> {
    return this.repo.findOne({ where: { id }, relations: ['tables'] });
  }
}
