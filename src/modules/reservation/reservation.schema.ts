import Joi from 'joi';

export const createReservationSchema = Joi.object({
  customer_name: Joi.string()
    .min(1)
    .max(255)
    .required()
    .messages({
      'string.empty': 'Customer name is required',
      'string.max': 'Customer name cannot exceed 255 characters'
    }),
  phone: Joi.string()
    .min(1)
    .max(50)
    .required()
    .messages({
      'string.empty': 'Phone number is required',
      'string.max': 'Phone number cannot exceed 50 characters'
    }),
  party_size: Joi.number()
    .integer()
    .min(1)
    .required()
    .messages({
      'number.min': 'Party size must be at least 1',
      'any.required': 'Party size is required'
    }),
  date_time: Joi.string()
    .isoDate()
    .required()
    .messages({
      'string.isoDate': 'Date/time must be in ISO format (e.g., 2026-01-15T19:00:00Z)',
      'any.required': 'Date/time is required'
    }),
  duration: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.min': 'Duration must be at least 1 minute'
    })
});

export const modifyReservationSchema = Joi.object({
  customer_name: Joi.string()
    .min(1)
    .max(255)
    .optional()
    .messages({
      'string.max': 'Customer name cannot exceed 255 characters'
    }),
  phone: Joi.string()
    .min(1)
    .max(50)
    .optional()
    .messages({
      'string.max': 'Phone number cannot exceed 50 characters'
    }),
  party_size: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.min': 'Party size must be at least 1'
    }),
  date_time: Joi.string()
    .isoDate()
    .optional()
    .messages({
      'string.isoDate': 'Date/time must be in ISO format (e.g., 2026-01-15T19:00:00Z)'
    }),
  duration: Joi.number()
    .integer()
    .min(1)
    .optional()
    .messages({
      'number.min': 'Duration must be at least 1 minute'
    })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

export const reservationListQuerySchema = Joi.object({
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Date must be in YYYY-MM-DD format (e.g., 2026-01-12)'
    }),
  status: Joi.string()
    .valid('pending', 'confirmed', 'completed', 'cancelled')
    .optional()
    .messages({
      'any.only': 'Status must be one of: pending, confirmed, completed, cancelled'
    })
});
