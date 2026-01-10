import Joi from 'joi';
import { TIME_FORMAT_REGEX } from '../../utils/time';

export const createRestaurantSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  opening_time: Joi.string().pattern(TIME_FORMAT_REGEX).required(),
  closing_time: Joi.string().pattern(TIME_FORMAT_REGEX).required(),
  total_tables: Joi.number().integer().min(1).required(),
  peak_hours_start: Joi.string().pattern(TIME_FORMAT_REGEX).optional(),
  peak_hours_end: Joi.string().pattern(TIME_FORMAT_REGEX).optional(),
  peak_hours_max_duration: Joi.number().integer().min(1).optional()
}).and('peak_hours_start', 'peak_hours_end');
