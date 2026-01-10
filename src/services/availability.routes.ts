import { Router } from 'express';
import { checkAvailability } from './availability.controller';
import { availabilityQuerySchema } from './availability.schema';
import { validate } from '../middleware/validate';

const router = Router({ mergeParams: true });

router.get('/', validate(availabilityQuerySchema, 'query'), checkAvailability);

export default router;
