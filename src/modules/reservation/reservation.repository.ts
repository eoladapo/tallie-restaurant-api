import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/data-source';
import { Reservation, ReservationStatus } from './reservation.entity';
import { CreateReservationDTO } from '../../dto';

export interface CreateReservationData extends CreateReservationDTO {
  restaurant_id: string;
  table_id: string;
  start_time: Date;
  end_time: Date;
  duration: number;
}

export class ReservationRepository {
  private repo: Repository<Reservation>;

  constructor() {
    this.repo = AppDataSource.getRepository(Reservation);
  }

  async create(data: CreateReservationData): Promise<Reservation> {
    const reservation = this.repo.create({
      restaurant_id: data.restaurant_id,
      table_id: data.table_id,
      customer_name: data.customer_name,
      phone: data.phone,
      party_size: data.party_size,
      start_time: data.start_time,
      end_time: data.end_time,
      duration: data.duration,
      status: 'confirmed',
      confirmation_sent: true,
    });
    return this.repo.save(reservation);
  }

  async save(reservation: Reservation): Promise<Reservation> {
    return this.repo.save(reservation);
  }

  async findById(id: string): Promise<Reservation | null> {
    return this.repo.findOne({ where: { id }, relations: ['table', 'restaurant'] });
  }

  async findConflicting(tableId: string, startTime: Date, endTime: Date, excludeId?: string): Promise<Reservation | null> {
    const qb = this.repo
      .createQueryBuilder('r')
      .where('r.table_id = :tableId', { tableId })
      .andWhere('r.status != :cancelled', { cancelled: 'cancelled' })
      .andWhere('r.start_time < :endTime', { endTime })
      .andWhere('r.end_time > :startTime', { startTime });
    if (excludeId) qb.andWhere('r.id != :excludeId', { excludeId });
    return qb.getOne();
  }

  async findByRestaurantAndDate(restaurantId: string, date: string, status?: ReservationStatus): Promise<Reservation[]> {
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const qb = this.repo
      .createQueryBuilder('r')
      .where('r.restaurant_id = :restaurantId', { restaurantId })
      .andWhere('r.start_time >= :startOfDay', { startOfDay })
      .andWhere('r.start_time <= :endOfDay', { endOfDay })
      .orderBy('r.start_time', 'ASC');
    if (status) qb.andWhere('r.status = :status', { status });
    return qb.getMany();
  }

  /**
   * Finds the smallest available table that fits the party size with no time conflicts.
   * Query logic:
   * 1. Filter tables by restaurant and minimum capacity
   * 2. Exclude tables with overlapping reservations (overlap = start < endTime AND end > startTime)
   * 3. Return smallest suitable table (seating optimization per requirement 6.2)
   */
  async findAvailableTable(
    restaurantId: string,
    partySize: number,
    startTime: Date,
    endTime: Date,
    excludeId?: string
  ): Promise<{ id: string; table_number: string; capacity: number } | null> {
    const excludeClause = excludeId ? 'AND r.id != $5' : '';
    const result = await AppDataSource.query(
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
             ${excludeClause}
         )
       ORDER BY t.capacity ASC
       LIMIT 1`,
      excludeId ? [restaurantId, partySize, startTime, endTime, excludeId] : [restaurantId, partySize, startTime, endTime]
    );
    return result[0] || null;
  }
}
