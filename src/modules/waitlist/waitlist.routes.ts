import { Router } from 'express';
import { joinWaitlist, getWaitlistStatus, removeFromWaitlist } from './waitlist.controller';
import { createWaitlistSchema } from './waitlist.schema';
import { validate } from '../../middleware/validate';

const router = Router({ mergeParams: true });

router.post('/', validate(createWaitlistSchema), joinWaitlist);
router.get('/:entryId', getWaitlistStatus);
router.delete('/:entryId', removeFromWaitlist);

export default router;
