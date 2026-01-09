import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/data-source';
import { Table } from './table.entity';
import { CreateTableDTO } from '../../dto';

export class TableRepository {
  private repo: Repository<Table>;

  constructor() {
    this.repo = AppDataSource.getRepository(Table);
  }

  async create(restaurantId: string, data: CreateTableDTO): Promise<Table> {
    const table = this.repo.create({ restaurant_id: restaurantId, ...data });
    return this.repo.save(table);
  }

  async findById(id: string): Promise<Table | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByRestaurantAndNumber(restaurantId: string, tableNumber: string): Promise<Table | null> {
    return this.repo.findOne({ where: { restaurant_id: restaurantId, table_number: tableNumber } });
  }

  async findByRestaurant(restaurantId: string): Promise<Table[]> {
    return this.repo.find({ where: { restaurant_id: restaurantId }, order: { capacity: 'ASC' } });
  }
}
