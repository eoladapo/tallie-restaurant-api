import { Router } from 'express';
import restaurantRoutes from '../modules/restaurant/restaurant.routes';
import tableRoutes from '../modules/table/table.routes';
import reservationRoutes from '../modules/reservation/reservation.routes';
import waitlistRoutes from '../modules/waitlist/waitlist.routes';

const router = Router();

router.use('/restaurants', restaurantRoutes);
router.use('/restaurants', tableRoutes);
router.use('/restaurants', reservationRoutes);
router.use('/reservations', reservationRoutes);
router.use('/restaurants', waitlistRoutes);

export default router;
