import { Router } from 'express';
import restaurantRoutes from '../modules/restaurant/restaurant.routes';
import tableRoutes from '../modules/table/table.routes';
import reservationRoutes from '../modules/reservation/reservation.routes';
import waitlistRoutes from '../modules/waitlist/waitlist.routes';
import availabilityRoutes from '../services/availability.routes';
import { validateUUID } from '../middleware/validate';

const router = Router();

router.use('/restaurants', restaurantRoutes);
router.use('/restaurants/:id/tables', validateUUID('id'), tableRoutes);
router.use('/reservations', reservationRoutes);
router.use('/restaurants/:id/reservations', validateUUID('id'), reservationRoutes);
router.use('/restaurants/:id/availability', validateUUID('id'), availabilityRoutes);
router.use('/restaurants/:id/waitlist', validateUUID('id'), waitlistRoutes);

export default router;
