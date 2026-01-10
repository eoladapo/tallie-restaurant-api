import { Request, Response, NextFunction } from 'express';
import { RestaurantService } from './restaurant.service';
import { NotFoundError } from '../../middleware/error-handler';

const service = new RestaurantService();

export async function createRestaurant(req: Request, res: Response, next: NextFunction) {
  try {
    const restaurant = await service.create(req.body);
    res.status(201).json(restaurant);
  } catch (err) {
    next(err);
  }
}

export async function getRestaurantById(req: Request, res: Response, next: NextFunction) {
  try {
    const restaurant = await service.getWithTables(req.params.id);
    if (!restaurant) throw new NotFoundError('Restaurant');
    res.json(restaurant);
  } catch (err) {
    next(err);
  }
}
