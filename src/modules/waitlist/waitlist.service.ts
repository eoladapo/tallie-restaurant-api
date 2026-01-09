import { WaitlistEntry } from './waitlist.entity';
import { WaitlistRepository } from './waitlist.repository';
import { NotificationService } from '../../services/notification.service';
import { CreateWaitlistDTO } from '../../dto';

export class WaitlistService {
  private repository: WaitlistRepository;
  private notificationService: NotificationService;

  constructor() {
    this.repository = new WaitlistRepository();
    this.notificationService = new NotificationService();
  }

  async join(restaurantId: string, data: CreateWaitlistDTO): Promise<WaitlistEntry> {
    const maxPosition = await this.repository.getMaxPosition(restaurantId);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return this.repository.create(restaurantId, data, maxPosition + 1, expiresAt);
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
