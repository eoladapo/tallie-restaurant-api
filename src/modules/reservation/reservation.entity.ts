import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Restaurant } from '../restaurant/restaurant.entity';
import { Table } from '../table/table.entity';

export type ReservationStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

@Entity('reservations')
@Index(['table_id', 'start_time', 'end_time'])
@Index(['restaurant_id', 'start_time'])
@Index(['status'])
export class Reservation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  restaurant_id!: string;

  @Column({ type: 'uuid' })
  table_id!: string;

  @Column({ type: 'varchar', length: 255 })
  customer_name!: string;

  @Column({ type: 'varchar', length: 50 })
  phone!: string;

  @Column({ type: 'int' })
  party_size!: number;

  @Column({ type: 'timestamptz' })
  start_time!: Date;

  @Column({ type: 'timestamptz' })
  end_time!: Date;

  @Column({ type: 'int' })
  duration!: number;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status!: ReservationStatus;

  @Column({ type: 'boolean', default: false })
  confirmation_sent!: boolean;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.reservations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'restaurant_id' })
  restaurant!: Restaurant;

  @ManyToOne(() => Table, (table) => table.reservations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'table_id' })
  table!: Table;
}
