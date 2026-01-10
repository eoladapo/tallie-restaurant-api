import { Request, Response, NextFunction } from 'express';
import { TableService } from './table.service';
import { RestaurantService } from '../restaurant/restaurant.service';
import { NotFoundError } from '../../middleware/error-handler';

const service = new TableService();
const restaurantService = new RestaurantService();

export async function createTable(req: Request, res: Response, next: NextFunction) {
  try {
    const restaurant = await restaurantService.getById(req.params.id);
    if (!restaurant) throw new NotFoundError('Restaurant');
    const table = await service.create(req.params.id, req.body);
    res.status(201).json(table);
  } catch (err) {
    next(err);
  }
}

export async function getTablesByRestaurant(req: Request, res: Response, next: NextFunction) {
  try {
    const restaurant = await restaurantService.getById(req.params.id);
    if (!restaurant) throw new NotFoundError('Restaurant');
    const tables = await service.getByRestaurant(req.params.id);
    res.json(tables);
  } catch (err) {
    next(err);
  }
}
