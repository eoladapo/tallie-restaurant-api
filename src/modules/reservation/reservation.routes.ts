import { Router } from 'express';
import {
  createReservation,
  getReservationsByRestaurant,
  getReservationById,
  modifyReservation,
  cancelReservation
} from './reservation.controller';
import { createReservationSchema, modifyReservationSchema, reservationListQuerySchema } from './reservation.schema';
import { validate } from '../../middleware/validate';

const router = Router({ mergeParams: true });

router.post('/', validate(createReservationSchema), createReservation);
router.get('/', validate(reservationListQuerySchema, 'query'), getReservationsByRestaurant);
router.get('/:id', getReservationById);
router.patch('/:id', validate(modifyReservationSchema), modifyReservation);
router.delete('/:id', cancelReservation);

export default router;
