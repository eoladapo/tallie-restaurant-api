import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Table } from '../table/table.entity';
import { Reservation } from '../reservation/reservation.entity';
import { WaitlistEntry } from '../waitlist/waitlist.entity';

@Entity('restaurants')
export class Restaurant {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'time' })
  opening_time!: string;

  @Column({ type: 'time' })
  closing_time!: string;

  @Column({ type: 'int' })
  total_tables!: number;

  @Column({ type: 'time', nullable: true })
  peak_hours_start!: string | null;

  @Column({ type: 'time', nullable: true })
  peak_hours_end!: string | null;

  @Column({ type: 'int', nullable: true })
  peak_hours_max_duration!: number | null;

  @CreateDateColumn()
  created_at!: Date;

  @OneToMany(() => Table, (table) => table.restaurant)
  tables!: Table[];

  @OneToMany(() => Reservation, (reservation) => reservation.restaurant)
  reservations!: Reservation[];

  @OneToMany(() => WaitlistEntry, (entry) => entry.restaurant)
  waitlist!: WaitlistEntry[];
}
