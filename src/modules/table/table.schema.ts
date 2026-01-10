import Joi from 'joi';

export const createTableSchema = Joi.object({
  table_number: Joi.string().min(1).max(50).required(),
  capacity: Joi.number().integer().min(1).required()
});
