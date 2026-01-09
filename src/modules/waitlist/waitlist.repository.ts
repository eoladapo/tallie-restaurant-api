import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/data-source';
import { WaitlistEntry } from './waitlist.entity';
import { CreateWaitlistDTO } from '../../dto';

export class WaitlistRepository {
  private repo: Repository<WaitlistEntry>;

  constructor() {
    this.repo = AppDataSource.getRepository(WaitlistEntry);
  }

  async create(restaurantId: string, data: CreateWaitlistDTO, position: number, expiresAt: Date): Promise<WaitlistEntry> {
    const entry = this.repo.create({
      restaurant_id: restaurantId,
      customer_name: data.customer_name,
      phone: data.phone,
      party_size: data.party_size,
      preferred_date_time: new Date(data.preferred_date_time),
      position,
      expires_at: expiresAt,
      notified: false,
    });
    return this.repo.save(entry);
  }

  async save(entry: WaitlistEntry): Promise<WaitlistEntry> {
    return this.repo.save(entry);
  }

  async findById(id: string): Promise<WaitlistEntry | null> {
    return this.repo.findOne({ where: { id } });
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete({ id });
  }

  async getMaxPosition(restaurantId: string): Promise<number> {
    const result = await this.repo
      .createQueryBuilder('w')
      .select('MAX(w.position)', 'max')
      .where('w.restaurant_id = :restaurantId', { restaurantId })
      .getRawOne();
    return result?.max || 0;
  }

  async findFirstEligible(restaurantId: string, partySize: number): Promise<WaitlistEntry | null> {
    return this.repo
      .createQueryBuilder('w')
      .where('w.restaurant_id = :restaurantId', { restaurantId })
      .andWhere('w.party_size <= :partySize', { partySize })
      .andWhere('w.expires_at > :now', { now: new Date() })
      .andWhere('w.notified = false')
      .orderBy('w.position', 'ASC')
      .getOne();
  }

  async deleteExpired(): Promise<void> {
    await this.repo.createQueryBuilder().delete().where('expires_at < :now', { now: new Date() }).execute();
  }
}
