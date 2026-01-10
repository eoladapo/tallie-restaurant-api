import { Router } from 'express';
import { createRestaurant, getRestaurantById } from './restaurant.controller';
import { createRestaurantSchema } from './restaurant.schema';
import { validate } from '../../middleware/validate';

const router = Router();

router.post('/', validate(createRestaurantSchema), createRestaurant);
router.get('/:id', getRestaurantById);

export default router;
