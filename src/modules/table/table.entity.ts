import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn, Unique } from 'typeorm';
import { Restaurant } from '../restaurant/restaurant.entity';
import { Reservation } from '../reservation/reservation.entity';

@Entity('tables')
@Unique(['restaurant_id', 'table_number'])
export class Table {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  restaurant_id!: string;

  @Column({ type: 'varchar', length: 50 })
  table_number!: string;

  @Column({ type: 'int' })
  capacity!: number;

  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.tables, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'restaurant_id' })
  restaurant!: Restaurant;

  @OneToMany(() => Reservation, (reservation) => reservation.table)
  reservations!: Reservation[];
}
