import { Router } from 'express';
import { joinWaitlist, getWaitlistStatus, removeFromWaitlist } from './waitlist.controller';
import { createWaitlistSchema } from './waitlist.schema';
import { validate, validateUUID } from '../../middleware/validate';

const router = Router({ mergeParams: true });

router.post('/', validate(createWaitlistSchema), joinWaitlist);
router.get('/:entryId', validateUUID('entryId'), getWaitlistStatus);
router.delete('/:entryId', validateUUID('entryId'), removeFromWaitlist);

export default router;
