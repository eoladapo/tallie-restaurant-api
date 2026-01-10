import request from 'supertest';
import { app } from '../../app';
import { clearDatabase } from '../test-utils';

describe('Availability Integration Tests', () => {
  let restaurantId: string;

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

    await request(app)
      .post(`/api/restaurants/${restaurantId}/tables`)
      .send({ table_number: 'T1', capacity: 4 });

    await request(app)
      .post(`/api/restaurants/${restaurantId}/tables`)
      .send({ table_number: 'T2', capacity: 6 });
  });

  describe('Check Availability', () => {
    it('should return available tables for time slot', async () => {
      await request(app)
        .post(`/api/restaurants/${restaurantId}/reservations`)
        .send({
          customer_name: 'John Doe',
          phone: '1234567890',
          party_size: 4,
          date_time: '2025-01-15T19:00:00Z',
          duration: 120
        });

      const res = await request(app)
        .get(`/api/restaurants/${restaurantId}/availability`)
        .query({
          date: '2025-01-15',
          time: '19:00',
          party_size: 4,
          duration: 60
        });

      expect(res.status).toBe(200);
      expect(res.body.available).toBe(true);
      expect(res.body.tables.length).toBe(1);
    });
  });
});
