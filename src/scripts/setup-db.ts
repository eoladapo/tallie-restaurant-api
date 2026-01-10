import 'reflect-metadata';
import { AppDataSource } from '../config/data-source';

/**
 * Database setup script that adds the exclusion constraint
 * for preventing double-bookings at the database level.
 * 
 * This script:
 * 1. Initializes the database connection (tables created via synchronize in dev)
 * 2. Enables the btree_gist extension (required for exclusion constraints)
 * 3. Adds an exclusion constraint to prevent overlapping reservations for the same table
 * 
 * Run this after starting the app for the first time to add the constraint.
 */
async function setupDatabase() {
  console.log('🔧 Starting database setup...');

  try {
    await AppDataSource.initialize();
    console.log('✅ Database connected');

    // Enable btree_gist extension (required for exclusion constraints with different types)
    await AppDataSource.query(`CREATE EXTENSION IF NOT EXISTS btree_gist;`);
    console.log('✅ btree_gist extension enabled');

    // Drop existing constraint if it exists (for idempotency)
    await AppDataSource.query(`
      ALTER TABLE reservations 
      DROP CONSTRAINT IF EXISTS no_overlapping_reservations;
    `);

    // Add exclusion constraint to prevent overlapping reservations for the same table
    // This constraint ensures that for any given table_id, no two non-cancelled 
    // reservations can have overlapping time ranges.
    // 
    // The constraint uses:
    // - table_id with = operator (same table)
    // - tstzrange(start_time, end_time) with && operator (overlapping time ranges)
    // - WHERE clause to exclude cancelled reservations
    await AppDataSource.query(`
      ALTER TABLE reservations 
      ADD CONSTRAINT no_overlapping_reservations 
      EXCLUDE USING gist (
        table_id WITH =,
        tstzrange(start_time, end_time) WITH &&
      )
      WHERE (status != 'cancelled');
    `);
    console.log('✅ Exclusion constraint added for double-booking prevention');

    // Verify the constraint exists
    const constraintCheck = await AppDataSource.query(`
      SELECT conname FROM pg_constraint 
      WHERE conname = 'no_overlapping_reservations';
    `);

    if (constraintCheck.length > 0) {
      console.log('✅ Constraint verified: no_overlapping_reservations');
    } else {
      console.error('❌ Constraint was not created properly');
      process.exit(1);
    }

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\nThe database now has:');
    console.log('  - Exclusion constraint to prevent double-bookings at the database level');
    console.log('  - btree_gist extension for efficient range queries');

    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();
