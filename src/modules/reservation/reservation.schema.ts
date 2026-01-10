import Joi from 'joi';

export const createReservationSchema = Joi.object({
  customer_name: Joi.string().min(1).max(255).required(),
  phone: Joi.string().min(1).max(50).required(),
  party_size: Joi.number().integer().min(1).required(),
  date_time: Joi.string().isoDate().required(),
  duration: Joi.number().integer().min(1).optional()
});

export const modifyReservationSchema = Joi.object({
  customer_name: Joi.string().min(1).max(255).optional(),
  phone: Joi.string().min(1).max(50).optional(),
  party_size: Joi.number().integer().min(1).optional(),
  date_time: Joi.string().isoDate().optional(),
  duration: Joi.number().integer().min(1).optional()
}).min(1);

export const reservationListQuerySchema = Joi.object({
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: Joi.string().valid('pending', 'confirmed', 'completed', 'cancelled').optional()
});
