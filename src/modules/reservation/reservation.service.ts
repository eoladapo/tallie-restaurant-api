import { Reservation, ReservationStatus } from './reservation.entity';
import { ReservationRepository } from './reservation.repository';
import { RestaurantRepository } from '../restaurant/restaurant.repository';
import { NotificationService } from '../../services/notification.service';
import { isWithinOperatingHours, isDuringPeakHours } from '../../utils';
import { CreateReservationDTO, ModifyReservationDTO } from '../../dto';
import {
  NotFoundError,
  ValidationError,
  OutsideOperatingHoursError,
  PeakHoursDurationError,
  NoAvailableTablesError,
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

  private async findAvailableTable(restaurantId: string, partySize: number, startTime: Date, endTime: Date, excludeId?: string) {
    return this.repository.findAvailableTable(restaurantId, partySize, startTime, endTime, excludeId);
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

    const table = await this.findAvailableTable(restaurantId, data.party_size, startTime, endTime);
    if (!table) throw new NoAvailableTablesError();

    const reservation = await this.repository.create({
      ...data,
      restaurant_id: restaurantId,
      table_id: table.id,
      start_time: startTime,
      end_time: endTime,
      duration,
    });
    this.notificationService.sendConfirmation(reservation);
    return reservation;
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

    if (data.date_time || data.party_size || data.duration) {
      const table = await this.findAvailableTable(reservation.restaurant_id, partySize, startTime, endTime, id);
      if (!table) throw new NoAvailableTablesError();
      reservation.table_id = table.id;
    }

    if (data.customer_name) reservation.customer_name = data.customer_name;
    if (data.phone) reservation.phone = data.phone;
    if (data.party_size) reservation.party_size = data.party_size;
    if (data.date_time) reservation.start_time = startTime;
    if (data.duration || data.date_time) {
      reservation.end_time = endTime;
      reservation.duration = duration;
    }

    return this.repository.save(reservation);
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
