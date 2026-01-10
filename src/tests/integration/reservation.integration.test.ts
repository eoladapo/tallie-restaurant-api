import request from 'supertest';
import { app } from '../../app';
import { clearDatabase } from '../test-utils';

describe('Reservation Integration Tests', () => {
  let restaurantId: string;
  let tableId: string;

  beforeEach(async () => {
    await clearDatabase();

    const restaurantRes = await request(app)
      .post('/api/restaurants')
      .send({
        name: 'Test Restaurant',
        opening_time: '10:00',
        closing_time: '22:00',
        total_tables: 5
      });
    restaurantId = restaurantRes.body.id;

    const tableRes = await request(app)
      .post(`/api/restaurants/${restaurantId}/tables`)
      .send({ table_number: 'T1', capacity: 4 });
    tableId = tableRes.body.id;
  });

  describe('Create Reservation', () => {
    it('should create reservation with table assignment', async () => {
      const res = await request(app)
        .post(`/api/restaurants/${restaurantId}/reservations`)
        .send({
          customer_name: 'John Doe',
          phone: '1234567890',
          party_size: 2,
          date_time: '2025-01-15T19:00:00Z',
          duration: 120
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.customer_name).toBe('John Doe');
      expect(res.body.table_id).toBe(tableId);
      expect(res.body.confirmation_sent).toBe(true);
    });
  });


  describe('Double-Booking Prevention', () => {
    it('should reject overlapping reservation with 409', async () => {
      await request(app)
        .post(`/api/restaurants/${restaurantId}/reservations`)
        .send({
          customer_name: 'John Doe',
          phone: '1234567890',
          party_size: 2,
          date_time: '2025-01-15T19:00:00Z',
          duration: 120
        });

      const res = await request(app)
        .post(`/api/restaurants/${restaurantId}/reservations`)
        .send({
          customer_name: 'Jane Doe',
          phone: '0987654321',
          party_size: 2,
          date_time: '2025-01-15T20:00:00Z',
          duration: 60
        });

      expect(res.status).toBe(409);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Operating Hours Validation', () => {
    it('should reject reservation ending past closing time', async () => {
      const res = await request(app)
        .post(`/api/restaurants/${restaurantId}/reservations`)
        .send({
          customer_name: 'John Doe',
          phone: '1234567890',
          party_size: 2,
          date_time: '2025-01-15T21:30:00Z',
          duration: 120
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Cancel Reservation', () => {
    it('should cancel reservation and free table', async () => {
      const createRes = await request(app)
        .post(`/api/restaurants/${restaurantId}/reservations`)
        .send({
          customer_name: 'John Doe',
          phone: '1234567890',
          party_size: 2,
          date_time: '2025-01-15T19:00:00Z',
          duration: 120
        });

      const cancelRes = await request(app)
        .delete(`/api/reservations/${createRes.body.id}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe('cancelled');

      const newRes = await request(app)
        .post(`/api/restaurants/${restaurantId}/reservations`)
        .send({
          customer_name: 'Jane Doe',
          phone: '0987654321',
          party_size: 2,
          date_time: '2025-01-15T19:00:00Z',
          duration: 120
        });

      expect(newRes.status).toBe(201);
    });
  });

  describe('Concurrent Booking Prevention', () => {
    it('should allow only one of two concurrent requests for same table/time', async () => {
      const reservationData = {
        customer_name: 'Customer',
        phone: '1234567890',
        party_size: 2,
        date_time: '2025-01-15T19:00:00Z',
        duration: 120
      };

      const [res1, res2] = await Promise.all([
        request(app).post(`/api/restaurants/${restaurantId}/reservations`).send({ ...reservationData, customer_name: 'Customer 1' }),
        request(app).post(`/api/restaurants/${restaurantId}/reservations`).send({ ...reservationData, customer_name: 'Customer 2' })
      ]);

      const statuses = [res1.status, res2.status].sort();
      expect(statuses).toEqual([201, 409]);
    });
  });
});
