import { Request, Response, NextFunction } from 'express';
import { WaitlistService } from './waitlist.service';
import { RestaurantService } from '../restaurant/restaurant.service';
import { NotFoundError } from '../../middleware/error-handler';

const service = new WaitlistService();
const restaurantService = new RestaurantService();

export async function joinWaitlist(req: Request, res: Response, next: NextFunction) {
  try {
    const restaurant = await restaurantService.getById(req.params.id);
    if (!restaurant) throw new NotFoundError('Restaurant');
    const entry = await service.join(req.params.id, req.body);
    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
}

export async function getWaitlistStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const entry = await service.getStatus(req.params.entryId);
    if (!entry) throw new NotFoundError('Waitlist entry');
    res.json(entry);
  } catch (err) {
    next(err);
  }
}

export async function removeFromWaitlist(req: Request, res: Response, next: NextFunction) {
  try {
    const entry = await service.getStatus(req.params.entryId);
    if (!entry) throw new NotFoundError('Waitlist entry');
    await service.remove(req.params.entryId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
