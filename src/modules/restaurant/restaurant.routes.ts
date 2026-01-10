import { Router } from 'express';
import { createRestaurant, getRestaurantById } from './restaurant.controller';
import { createRestaurantSchema } from './restaurant.schema';
import { validate, validateUUID } from '../../middleware/validate';

const router = Router();

router.post('/', validate(createRestaurantSchema), createRestaurant);
router.get('/:id', validateUUID('id'), getRestaurantById);

export default router;
