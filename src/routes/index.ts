import { Router } from 'express';
import restaurantRoutes from '../modules/restaurant/restaurant.routes';
import tableRoutes from '../modules/table/table.routes';
import reservationRoutes from '../modules/reservation/reservation.routes';
import waitlistRoutes from '../modules/waitlist/waitlist.routes';
import availabilityRoutes from '../services/availability.routes';

const router = Router();

router.use('/restaurants', restaurantRoutes);
router.use('/restaurants/:id/tables', tableRoutes);
router.use('/reservations', reservationRoutes);
router.use('/restaurants/:id/reservations', reservationRoutes);
router.use('/restaurants/:id/availability', availabilityRoutes);
router.use('/restaurants/:id/waitlist', waitlistRoutes);

export default router;
