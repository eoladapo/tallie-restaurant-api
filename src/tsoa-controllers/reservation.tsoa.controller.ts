import { Controller, Get, Post, Patch, Delete, Route, Body, Path, Query, SuccessResponse, Tags } from 'tsoa';
import { ReservationService } from '../modules/reservation/reservation.service';
import { Reservation, ReservationStatus } from '../modules/reservation/reservation.entity';
import { CreateReservationDTO, ModifyReservationDTO } from '../dto';
import { NotFoundError } from '../middleware/error-handler';

@Route('restaurants/{restaurantId}/reservations')
@Tags('Reservations')
export class ReservationByRestaurantController extends Controller {
  private service = new ReservationService();

  @Post()
  @SuccessResponse(201, 'Created')
  async create(@Path() restaurantId: string, @Body() body: CreateReservationDTO): Promise<Reservation> {
    this.setStatus(201);
    return this.service.create(restaurantId, body);
  }

  @Get()
  async getByRestaurant(
    @Path() restaurantId: string,
    @Query() date: string,
    @Query() status?: ReservationStatus
  ): Promise<Reservation[]> {
    return this.service.getByRestaurantAndDate(restaurantId, date, status);
  }
}

@Route('reservations')
@Tags('Reservations')
export class ReservationTsoaController extends Controller {
  private service = new ReservationService();

  @Get('{id}')
  async getById(@Path() id: string): Promise<Reservation> {
    const reservation = await this.service.getById(id);
    if (!reservation) throw new NotFoundError('Reservation');
    return reservation;
  }

  @Patch('{id}')
  async modify(@Path() id: string, @Body() body: ModifyReservationDTO): Promise<Reservation> {
    return this.service.modify(id, body);
  }

  @Delete('{id}')
  async cancel(@Path() id: string): Promise<Reservation> {
    return this.service.cancel(id);
  }
}
