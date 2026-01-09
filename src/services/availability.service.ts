import { RestaurantRepository } from '../modules/restaurant/restaurant.repository';
import { TableRepository } from '../modules/table/table.repository';
import { ReservationRepository } from '../modules/reservation/reservation.repository';
import { timeToMinutes } from '../utils';
import { AvailabilityResult, AvailableTable, TimeSlot } from '../dto';
import { NotFoundError } from '../middleware/error-handler';

export class AvailabilityService {
  private restaurantRepository: RestaurantRepository;
  private tableRepository: TableRepository;
  private reservationRepository: ReservationRepository;

  constructor() {
    this.restaurantRepository = new RestaurantRepository();
    this.tableRepository = new TableRepository();
    this.reservationRepository = new ReservationRepository();
  }

  async check(restaurantId: string, date: string, time: string, partySize: number, duration = 90): Promise<AvailabilityResult> {
    const restaurant = await this.restaurantRepository.findById(restaurantId);
    if (!restaurant) throw new NotFoundError('Restaurant');

    const startTime = new Date(`${date}T${time}:00.000Z`);
    const endTime = new Date(startTime.getTime() + duration * 60000);

    const tables = await this.tableRepository.findByRestaurant(restaurantId);
    const availableTables: AvailableTable[] = [];

    for (const table of tables.filter(t => t.capacity >= partySize)) {
      const conflict = await this.reservationRepository.findConflicting(table.id, startTime, endTime);
      if (!conflict) {
        availableTables.push({ id: table.id, table_number: table.table_number, capacity: table.capacity });
      }
    }

    return { available: availableTables.length > 0, tables: availableTables };
  }

  async getTimeSlots(restaurantId: string, date: string, partySize: number, duration = 90): Promise<TimeSlot[]> {
    const restaurant = await this.restaurantRepository.findById(restaurantId);
    if (!restaurant) throw new NotFoundError('Restaurant');

    const openMinutes = timeToMinutes(restaurant.opening_time);
    const closeMinutes = timeToMinutes(restaurant.closing_time);
    const slots: TimeSlot[] = [];

    for (let m = openMinutes; m + duration <= closeMinutes; m += 30) {
      const time = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      const result = await this.check(restaurantId, date, time, partySize, duration);
      if (result.available) {
        const endM = m + duration;
        const endTime = `${String(Math.floor(endM / 60)).padStart(2, '0')}:${String(endM % 60).padStart(2, '0')}`;
        slots.push({ start_time: time, end_time: endTime, available_tables: result.tables.length });
      }
    }
    return slots;
  }
}
