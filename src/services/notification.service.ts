import { logger } from '../config/logger';
import { Reservation } from '../modules/reservation/reservation.entity';
import { WaitlistEntry } from '../modules/waitlist/waitlist.entity';

export class NotificationService {
  sendConfirmation(reservation: Reservation): void {
    logger.info('CONFIRMATION', {
      customer_name: reservation.customer_name,
      phone: reservation.phone,
      reservation_id: reservation.id,
      start_time: reservation.start_time,
      duration: reservation.duration,
      timestamp: new Date().toISOString(),
    });
  }

  sendCancellation(reservation: Reservation): void {
    logger.info('CANCELLATION', {
      customer_name: reservation.customer_name,
      phone: reservation.phone,
      reservation_id: reservation.id,
      timestamp: new Date().toISOString(),
    });
  }

  notifyWaitlistCustomer(entry: WaitlistEntry): void {
    logger.info('WAITLIST_NOTIFICATION', {
      customer_name: entry.customer_name,
      phone: entry.phone,
      party_size: entry.party_size,
      preferred_date_time: entry.preferred_date_time,
      timestamp: new Date().toISOString(),
    });
  }
}
