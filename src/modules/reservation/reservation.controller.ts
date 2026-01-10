import { Request, Response, NextFunction } from 'express';
import { ReservationService } from './reservation.service';
import { ReservationStatus } from './reservation.entity';
import { NotFoundError } from '../../middleware/error-handler';

const service = new ReservationService();

export async function createReservation(req: Request, res: Response, next: NextFunction) {
  try {
    const reservation = await service.create(req.params.id, req.body);
    res.status(201).json(reservation);
  } catch (err) {
    next(err);
  }
}

export async function getReservationsByRestaurant(req: Request, res: Response, next: NextFunction) {
  try {
    const { date, status } = req.query;
    const reservations = await service.getByRestaurantAndDate(
      req.params.id,
      date as string,
      status as ReservationStatus | undefined
    );
    res.json(reservations);
  } catch (err) {
    next(err);
  }
}

export async function getReservationById(req: Request, res: Response, next: NextFunction) {
  try {
    const reservation = await service.getById(req.params.id);
    if (!reservation) throw new NotFoundError('Reservation');
    res.json(reservation);
  } catch (err) {
    next(err);
  }
}

export async function modifyReservation(req: Request, res: Response, next: NextFunction) {
  try {
    const reservation = await service.modify(req.params.id, req.body);
    res.json(reservation);
  } catch (err) {
    next(err);
  }
}

export async function cancelReservation(req: Request, res: Response, next: NextFunction) {
  try {
    const reservation = await service.cancel(req.params.id);
    res.json(reservation);
  } catch (err) {
    next(err);
  }
}
