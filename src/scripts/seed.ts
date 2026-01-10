import 'reflect-metadata';
import { AppDataSource } from '../config/data-source';
import { Restaurant } from '../modules/restaurant/restaurant.entity';
import { Table } from '../modules/table/table.entity';
import { Reservation } from '../modules/reservation/reservation.entity';
import { WaitlistEntry } from '../modules/waitlist/waitlist.entity';

async function seed() {
  console.log('🌱 Starting database seed...');

  await AppDataSource.initialize();
  console.log('✅ Database connected');

  const restaurantRepo = AppDataSource.getRepository(Restaurant);
  const tableRepo = AppDataSource.getRepository(Table);
  const reservationRepo = AppDataSource.getRepository(Reservation);
  const waitlistRepo = AppDataSource.getRepository(WaitlistEntry);

  // Clear existing data (using query builder to allow empty tables)
  await waitlistRepo.createQueryBuilder().delete().from(WaitlistEntry).execute();
  await reservationRepo.createQueryBuilder().delete().from(Reservation).execute();
  await tableRepo.createQueryBuilder().delete().from(Table).execute();
  await restaurantRepo.createQueryBuilder().delete().from(Restaurant).execute();
  console.log('🗑️  Cleared existing data');

  // Create restaurants
  const restaurants = await restaurantRepo.save([
    {
      name: 'The Italian Place',
      opening_time: '10:00',
      closing_time: '22:00',
      total_tables: 10,
      peak_hours_start: '18:00',
      peak_hours_end: '21:00',
      peak_hours_max_duration: 90,
    },
    {
      name: 'Sushi Paradise',
      opening_time: '11:30',
      closing_time: '23:00',
      total_tables: 8,
      peak_hours_start: '19:00',
      peak_hours_end: '21:30',
      peak_hours_max_duration: 120,
    },
    {
      name: 'The Steakhouse',
      opening_time: '16:00',
      closing_time: '00:00',
      total_tables: 15,
      peak_hours_start: '19:00',
      peak_hours_end: '22:00',
      peak_hours_max_duration: 90,
    },
  ]);
  console.log(`✅ Created ${restaurants.length} restaurants`);


  // Create tables for each restaurant
  const tableConfigs = [
    // The Italian Place - 10 tables
    {
      restaurant: restaurants[0], tables: [
        { table_number: 'T1', capacity: 2 },
        { table_number: 'T2', capacity: 2 },
        { table_number: 'T3', capacity: 4 },
        { table_number: 'T4', capacity: 4 },
        { table_number: 'T5', capacity: 4 },
        { table_number: 'T6', capacity: 6 },
        { table_number: 'T7', capacity: 6 },
        { table_number: 'T8', capacity: 8 },
        { table_number: 'T9', capacity: 8 },
        { table_number: 'T10', capacity: 10 },
      ]
    },
    // Sushi Paradise - 8 tables
    {
      restaurant: restaurants[1], tables: [
        { table_number: 'S1', capacity: 2 },
        { table_number: 'S2', capacity: 2 },
        { table_number: 'S3', capacity: 4 },
        { table_number: 'S4', capacity: 4 },
        { table_number: 'S5', capacity: 6 },
        { table_number: 'S6', capacity: 6 },
        { table_number: 'BAR1', capacity: 1 },
        { table_number: 'BAR2', capacity: 1 },
      ]
    },
    // The Steakhouse - 15 tables
    {
      restaurant: restaurants[2], tables: [
        { table_number: 'A1', capacity: 2 },
        { table_number: 'A2', capacity: 2 },
        { table_number: 'A3', capacity: 2 },
        { table_number: 'B1', capacity: 4 },
        { table_number: 'B2', capacity: 4 },
        { table_number: 'B3', capacity: 4 },
        { table_number: 'B4', capacity: 4 },
        { table_number: 'C1', capacity: 6 },
        { table_number: 'C2', capacity: 6 },
        { table_number: 'C3', capacity: 6 },
        { table_number: 'D1', capacity: 8 },
        { table_number: 'D2', capacity: 8 },
        { table_number: 'VIP1', capacity: 10 },
        { table_number: 'VIP2', capacity: 12 },
        { table_number: 'PRIVATE', capacity: 20 },
      ]
    },
  ];

  const allTables: Table[] = [];
  for (const config of tableConfigs) {
    const tables = await tableRepo.save(
      config.tables.map(t => ({
        restaurant_id: config.restaurant.id,
        table_number: t.table_number,
        capacity: t.capacity,
      }))
    );
    allTables.push(...tables);
  }
  console.log(`✅ Created ${allTables.length} tables`);

  // Helper to create dates
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const createDateTime = (baseDate: Date, hours: number, minutes: number = 0): Date => {
    const date = new Date(baseDate);
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  const addMinutes = (date: Date, minutes: number): Date => {
    return new Date(date.getTime() + minutes * 60000);
  };


  // Get tables by restaurant for reservations
  const italianTables = allTables.filter(t => t.restaurant_id === restaurants[0].id);
  const sushiTables = allTables.filter(t => t.restaurant_id === restaurants[1].id);
  const steakhouseTables = allTables.filter(t => t.restaurant_id === restaurants[2].id);

  // Create reservations
  const reservations = await reservationRepo.save([
    // The Italian Place - Today
    {
      restaurant_id: restaurants[0].id,
      table_id: italianTables[2].id, // T3 (4-seater)
      customer_name: 'John Smith',
      phone: '555-0101',
      party_size: 3,
      start_time: createDateTime(today, 12, 0),
      end_time: createDateTime(today, 14, 0),
      duration: 120,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    {
      restaurant_id: restaurants[0].id,
      table_id: italianTables[5].id, // T6 (6-seater)
      customer_name: 'Emily Johnson',
      phone: '555-0102',
      party_size: 5,
      start_time: createDateTime(today, 18, 30),
      end_time: createDateTime(today, 20, 0),
      duration: 90,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    {
      restaurant_id: restaurants[0].id,
      table_id: italianTables[7].id, // T8 (8-seater)
      customer_name: 'Michael Brown',
      phone: '555-0103',
      party_size: 7,
      start_time: createDateTime(today, 19, 0),
      end_time: createDateTime(today, 20, 30),
      duration: 90,
      status: 'pending' as const,
      confirmation_sent: false,
    },
    // The Italian Place - Tomorrow
    {
      restaurant_id: restaurants[0].id,
      table_id: italianTables[0].id, // T1 (2-seater)
      customer_name: 'Sarah Davis',
      phone: '555-0104',
      party_size: 2,
      start_time: createDateTime(tomorrow, 19, 0),
      end_time: createDateTime(tomorrow, 21, 0),
      duration: 120,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    {
      restaurant_id: restaurants[0].id,
      table_id: italianTables[9].id, // T10 (10-seater)
      customer_name: 'Corporate Event',
      phone: '555-0105',
      party_size: 10,
      start_time: createDateTime(tomorrow, 12, 0),
      end_time: createDateTime(tomorrow, 15, 0),
      duration: 180,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    // Sushi Paradise - Today
    {
      restaurant_id: restaurants[1].id,
      table_id: sushiTables[2].id, // S3 (4-seater)
      customer_name: 'David Wilson',
      phone: '555-0201',
      party_size: 4,
      start_time: createDateTime(today, 18, 0),
      end_time: createDateTime(today, 20, 0),
      duration: 120,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    {
      restaurant_id: restaurants[1].id,
      table_id: sushiTables[6].id, // BAR1 (1-seater)
      customer_name: 'Lisa Anderson',
      phone: '555-0202',
      party_size: 1,
      start_time: createDateTime(today, 19, 30),
      end_time: createDateTime(today, 21, 0),
      duration: 90,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    // Sushi Paradise - Tomorrow
    {
      restaurant_id: restaurants[1].id,
      table_id: sushiTables[4].id, // S5 (6-seater)
      customer_name: 'Birthday Party',
      phone: '555-0203',
      party_size: 6,
      start_time: createDateTime(tomorrow, 19, 0),
      end_time: createDateTime(tomorrow, 21, 0),
      duration: 120,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },

    // The Steakhouse - Today
    {
      restaurant_id: restaurants[2].id,
      table_id: steakhouseTables[3].id, // B1 (4-seater)
      customer_name: 'Robert Taylor',
      phone: '555-0301',
      party_size: 4,
      start_time: createDateTime(today, 18, 0),
      end_time: createDateTime(today, 20, 0),
      duration: 120,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    {
      restaurant_id: restaurants[2].id,
      table_id: steakhouseTables[12].id, // VIP1 (10-seater)
      customer_name: 'Anniversary Dinner',
      phone: '555-0302',
      party_size: 8,
      start_time: createDateTime(today, 19, 0),
      end_time: createDateTime(today, 21, 30),
      duration: 150,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    {
      restaurant_id: restaurants[2].id,
      table_id: steakhouseTables[14].id, // PRIVATE (20-seater)
      customer_name: 'Company Dinner',
      phone: '555-0303',
      party_size: 18,
      start_time: createDateTime(today, 19, 30),
      end_time: createDateTime(today, 22, 30),
      duration: 180,
      status: 'confirmed' as const,
      confirmation_sent: true,
    },
    // The Steakhouse - Tomorrow
    {
      restaurant_id: restaurants[2].id,
      table_id: steakhouseTables[0].id, // A1 (2-seater)
      customer_name: 'Jennifer Martinez',
      phone: '555-0304',
      party_size: 2,
      start_time: createDateTime(tomorrow, 20, 0),
      end_time: createDateTime(tomorrow, 22, 0),
      duration: 120,
      status: 'pending' as const,
      confirmation_sent: false,
    },
    // Cancelled reservation example
    {
      restaurant_id: restaurants[0].id,
      table_id: italianTables[3].id, // T4 (4-seater)
      customer_name: 'Cancelled Guest',
      phone: '555-0999',
      party_size: 4,
      start_time: createDateTime(today, 20, 0),
      end_time: createDateTime(today, 22, 0),
      duration: 120,
      status: 'cancelled' as const,
      confirmation_sent: true,
    },
  ]);
  console.log(`✅ Created ${reservations.length} reservations`);

  // Create waitlist entries
  const waitlistEntries = await waitlistRepo.save([
    {
      restaurant_id: restaurants[0].id,
      customer_name: 'Waiting Customer 1',
      phone: '555-1001',
      party_size: 4,
      preferred_date_time: createDateTime(today, 19, 0),
      position: 1,
      expires_at: addMinutes(createDateTime(today, 19, 0), 60),
      notified: false,
    },
    {
      restaurant_id: restaurants[0].id,
      customer_name: 'Waiting Customer 2',
      phone: '555-1002',
      party_size: 2,
      preferred_date_time: createDateTime(today, 19, 30),
      position: 2,
      expires_at: addMinutes(createDateTime(today, 19, 30), 60),
      notified: false,
    },
    {
      restaurant_id: restaurants[1].id,
      customer_name: 'Sushi Lover',
      phone: '555-1003',
      party_size: 6,
      preferred_date_time: createDateTime(tomorrow, 19, 0),
      position: 1,
      expires_at: addMinutes(createDateTime(tomorrow, 19, 0), 60),
      notified: true,
    },
    {
      restaurant_id: restaurants[2].id,
      customer_name: 'Steak Fan',
      phone: '555-1004',
      party_size: 4,
      preferred_date_time: createDateTime(today, 20, 0),
      position: 1,
      expires_at: addMinutes(createDateTime(today, 20, 0), 60),
      notified: false,
    },
  ]);
  console.log(`✅ Created ${waitlistEntries.length} waitlist entries`);

  console.log('\n🎉 Seed completed successfully!\n');
  console.log('📊 Summary:');
  console.log(`   - Restaurants: ${restaurants.length}`);
  console.log(`   - Tables: ${allTables.length}`);
  console.log(`   - Reservations: ${reservations.length}`);
  console.log(`   - Waitlist entries: ${waitlistEntries.length}`);
  console.log('\n📝 Restaurant IDs for testing:');
  restaurants.forEach(r => console.log(`   - ${r.name}: ${r.id}`));

  await AppDataSource.destroy();
  process.exit(0);
}

seed().catch((error) => {
  console.error('❌ Seed failed:', error);
  process.exit(1);
});
