import { Reservation, ReservationStatus } from './reservation.entity';
import { ReservationRepository } from './reservation.repository';
import { RestaurantRepository } from '../restaurant/restaurant.repository';
import { NotificationService } from '../../services/notification.service';
import { isWithinOperatingHours, isDuringPeakHours } from '../../utils';
import { CreateReservationDTO, ModifyReservationDTO } from '../../dto';
import { AppDataSource } from '../../config/data-source';
import {
  NotFoundError,
  ValidationError,
  OutsideOperatingHoursError,
  PeakHoursDurationError,
  NoAvailableTablesError,
  ConflictError,
  ReservationConflictError,
} from '../../middleware/error-handler';

export class ReservationService {
  private repository: ReservationRepository;
  private restaurantRepository: RestaurantRepository;
  private notificationService: NotificationService;

  constructor() {
    this.repository = new ReservationRepository();
    this.restaurantRepository = new RestaurantRepository();
    this.notificationService = new NotificationService();
  }

  async create(restaurantId: string, data: CreateReservationDTO): Promise<Reservation> {
    const restaurant = await this.restaurantRepository.findById(restaurantId);
    if (!restaurant) throw new NotFoundError('Restaurant');

    const duration = data.duration || 90;
    const startTime = new Date(data.date_time);
    const endTime = new Date(startTime.getTime() + duration * 60000);

    if (!isWithinOperatingHours(startTime, endTime, restaurant.opening_time, restaurant.closing_time)) {
      throw new OutsideOperatingHoursError(restaurant.opening_time, restaurant.closing_time);
    }

    if (isDuringPeakHours(startTime, restaurant.peak_hours_start, restaurant.peak_hours_end)) {
      const maxDuration = restaurant.peak_hours_max_duration || 90;
      if (duration > maxDuration) throw new PeakHoursDurationError(maxDuration);
    }

    try {
      const reservation = await AppDataSource.transaction('SERIALIZABLE', async (manager) => {
        const tableResult = await manager.query(
          `SELECT t.id, t.table_number, t.capacity
           FROM tables t
           WHERE t.restaurant_id = $1
             AND t.capacity >= $2
             AND NOT EXISTS (
               SELECT 1 FROM reservations r
               WHERE r.table_id = t.id
                 AND r.status != 'cancelled'
                 AND r.start_time < $4
                 AND r.end_time > $3
             )
           ORDER BY t.capacity ASC
           LIMIT 1
           FOR UPDATE`,
          [restaurantId, data.party_size, startTime, endTime]
        );

        const table = tableResult[0];
        if (!table) throw new NoAvailableTablesError();

        const newReservation = manager.create(Reservation, {
          restaurant_id: restaurantId,
          table_id: table.id,
          customer_name: data.customer_name,
          phone: data.phone,
          party_size: data.party_size,
          start_time: startTime,
          end_time: endTime,
          duration,
          status: 'confirmed',
          confirmation_sent: true,
        });

        return manager.save(newReservation);
      });

      this.notificationService.sendConfirmation(reservation);
      return reservation;
    } catch (error: any) {
      // Handle serialization failure (concurrent transaction conflict)
      if (error.code === '40001') {
        throw new ConflictError('Concurrent booking conflict. Please try again.');
      }
      // Handle exclusion constraint violation (double-booking attempt)
      if (error.code === '23P01') {
        throw new ReservationConflictError();
      }
      throw error;
    }
  }

  async getById(id: string): Promise<Reservation | null> {
    return this.repository.findById(id);
  }

  async getByRestaurantAndDate(restaurantId: string, date: string, status?: ReservationStatus): Promise<Reservation[]> {
    return this.repository.findByRestaurantAndDate(restaurantId, date, status);
  }

  async modify(id: string, data: ModifyReservationDTO): Promise<Reservation> {
    const reservation = await this.repository.findById(id);
    if (!reservation) throw new NotFoundError('Reservation');
    if (reservation.status === 'cancelled') throw new ValidationError('Cannot modify cancelled reservation');

    const restaurant = await this.restaurantRepository.findById(reservation.restaurant_id);
    if (!restaurant) throw new NotFoundError('Restaurant');

    const duration = data.duration ?? reservation.duration;
    const startTime = data.date_time ? new Date(data.date_time) : reservation.start_time;
    const endTime = new Date(startTime.getTime() + duration * 60000);
    const partySize = data.party_size ?? reservation.party_size;

    if (!isWithinOperatingHours(startTime, endTime, restaurant.opening_time, restaurant.closing_time)) {
      throw new OutsideOperatingHoursError(restaurant.opening_time, restaurant.closing_time);
    }

    const needsTableReassignment = data.date_time || data.party_size || data.duration;

    try {
      return await AppDataSource.transaction('SERIALIZABLE', async (manager) => {
        let tableId = reservation.table_id;

        if (needsTableReassignment) {
          const tableResult = await manager.query(
            `SELECT t.id, t.table_number, t.capacity
             FROM tables t
             WHERE t.restaurant_id = $1
               AND t.capacity >= $2
               AND NOT EXISTS (
                 SELECT 1 FROM reservations r
                 WHERE r.table_id = t.id
                   AND r.status != 'cancelled'
                   AND r.start_time < $4
                   AND r.end_time > $3
                   AND r.id != $5
               )
             ORDER BY t.capacity ASC
             LIMIT 1
             FOR UPDATE`,
            [reservation.restaurant_id, partySize, startTime, endTime, id]
          );

          if (!tableResult[0]) throw new NoAvailableTablesError();
          tableId = tableResult[0].id;
        }

        await manager.update(Reservation, id, {
          table_id: tableId,
          customer_name: data.customer_name ?? reservation.customer_name,
          phone: data.phone ?? reservation.phone,
          party_size: partySize,
          start_time: startTime,
          end_time: endTime,
          duration,
        });

        return manager.findOne(Reservation, { where: { id }, relations: ['table', 'restaurant'] }) as Promise<Reservation>;
      });
    } catch (error: any) {
      // Handle serialization failure (concurrent transaction conflict)
      if (error.code === '40001') {
        throw new ConflictError('Concurrent modification conflict. Please try again.');
      }
      // Handle exclusion constraint violation (double-booking attempt)
      if (error.code === '23P01') {
        throw new ReservationConflictError();
      }
      throw error;
    }
  }

  async cancel(id: string): Promise<Reservation> {
    const reservation = await this.repository.findById(id);
    if (!reservation) throw new NotFoundError('Reservation');
    reservation.status = 'cancelled';
    const saved = await this.repository.save(reservation);
    this.notificationService.sendCancellation(saved);
    return saved;
  }
}
