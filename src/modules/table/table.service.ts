import { Table } from './table.entity';
import { TableRepository } from './table.repository';
import { CreateTableDTO } from '../../dto';
import { ValidationError, DuplicateResourceError } from '../../middleware/error-handler';

export class TableService {
  private repository: TableRepository;

  constructor() {
    this.repository = new TableRepository();
  }

  async create(restaurantId: string, data: CreateTableDTO): Promise<Table> {
    if (data.capacity < 1 || !Number.isInteger(data.capacity)) {
      throw new ValidationError('Capacity must be a positive integer');
    }
    const existing = await this.repository.findByRestaurantAndNumber(restaurantId, data.table_number);
    if (existing) throw new DuplicateResourceError('Table number');
    return this.repository.create(restaurantId, data);
  }

  async getByRestaurant(restaurantId: string): Promise<Table[]> {
    return this.repository.findByRestaurant(restaurantId);
  }

  async getById(id: string): Promise<Table | null> {
    return this.repository.findById(id);
  }
}
