import { Router } from 'express';
import { createTable, getTablesByRestaurant } from './table.controller';
import { createTableSchema } from './table.schema';
import { validate } from '../../middleware/validate';

const router = Router({ mergeParams: true });

router.post('/', validate(createTableSchema), createTable);
router.get('/', getTablesByRestaurant);

export default router;
