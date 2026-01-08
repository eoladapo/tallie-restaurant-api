import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Restaurant } from '../restaurant/restaurant.entity';

@Entity('waitlist_entries')
@Index(['restaurant_id', 'preferred_date_time'])
@Index(['restaurant_id', 'position'])
export class WaitlistEntry {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  restaurant_id!: string;

  @Column({ type: 'varchar', length: 255 })
  customer_name!: string;

  @Column({ type: 'varchar', length: 50 })
  phone!: string;

  @Column({ type: 'int' })
  party_size!: number;

  @Column({ type: 'timestamptz' })
  preferred_date_time!: Date;

  @Column({ type: 'int' })
  position!: number;

  @Column({ type: 'timestamptz' })
  expires_at!: Date;

  @Column({ type: 'boolean', default: false })
  notified!: boolean;

  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.waitlist, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'restaurant_id' })
  restaurant!: Restaurant;
}
