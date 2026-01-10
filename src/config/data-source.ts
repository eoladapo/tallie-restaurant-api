import { DataSource } from 'typeorm';
import { config } from './env';
import { Restaurant } from '../modules/restaurant/restaurant.entity';
import { Table } from '../modules/table/table.entity';
import { Reservation } from '../modules/reservation/reservation.entity';
import { WaitlistEntry } from '../modules/waitlist/waitlist.entity';

const isDevelopment = config.nodeEnv === 'development';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: config.databaseUrl,
  synchronize: isDevelopment, // true for development, false for production
  logging: isDevelopment,
  entities: [Restaurant, Table, Reservation, WaitlistEntry],
});
