import { WaitlistEntry } from './waitlist.entity';
import { WaitlistRepository } from './waitlist.repository';
import { NotificationService } from '../../services/notification.service';
import { CreateWaitlistDTO } from '../../dto';
import { AppDataSource } from '../../config/data-source';

export class WaitlistService {
  private repository: WaitlistRepository;
  private notificationService: NotificationService;

  constructor() {
    this.repository = new WaitlistRepository();
    this.notificationService = new NotificationService();
  }

  async join(restaurantId: string, data: CreateWaitlistDTO): Promise<WaitlistEntry> {
    return AppDataSource.transaction(async (manager) => {
      const result = await manager.query(
        `SELECT COALESCE(MAX(position), 0) as max FROM waitlist_entries WHERE restaurant_id = $1 FOR UPDATE`,
        [restaurantId]
      );
      const position = (result[0]?.max || 0) + 1;
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      const entry = manager.create(WaitlistEntry, {
        restaurant_id: restaurantId,
        customer_name: data.customer_name,
        phone: data.phone,
        party_size: data.party_size,
        preferred_date_time: new Date(data.preferred_date_time),
        position,
        expires_at: expiresAt,
        notified: false,
      });

      return manager.save(entry);
    });
  }

  async getStatus(id: string): Promise<WaitlistEntry | null> {
    return this.repository.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async processForCancellation(restaurantId: string, partySize: number): Promise<void> {
    const entry = await this.repository.findFirstEligible(restaurantId, partySize);
    if (entry) {
      entry.notified = true;
      await this.repository.save(entry);
      this.notificationService.notifyWaitlistCustomer(entry);
    }
  }

  async cleanupExpired(): Promise<void> {
    await this.repository.deleteExpired();
  }
}
