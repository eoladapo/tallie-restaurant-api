import Joi from 'joi';
import { TIME_FORMAT_REGEX } from '../utils/time';

export const availabilityQuerySchema = Joi.object({
  date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
  time: Joi.string().pattern(TIME_FORMAT_REGEX).required(),
  party_size: Joi.number().integer().min(1).required(),
  duration: Joi.number().integer().min(1).optional()
});
