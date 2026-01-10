import Joi from 'joi';
import { TIME_FORMAT_REGEX } from '../utils/time';

export const availabilityQuerySchema = Joi.object({
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      'string.pattern.base': 'Date must be in YYYY-MM-DD format (e.g., 2026-01-12)',
      'any.required': 'Date is required'
    }),
  time: Joi.string()
    .pattern(TIME_FORMAT_REGEX)
    .required()
    .messages({
      'string.pattern.base': 'Time must be in HH:MM format (e.g., 19:00)',
      'any.required': 'Time is required'
    }),
  party_size: Joi.number()
    .integer()
    .min(1)
    .required()
    .messages({
      'number.min': 'Party size must be at least 1',
      'any.required': 'Party size is required'
    }),
  duration: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.min': 'Duration must be at least 1 minute'
    })
});
