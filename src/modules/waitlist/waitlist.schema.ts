import Joi from 'joi';

export const createWaitlistSchema = Joi.object({
  customer_name: Joi.string().min(1).max(255).required(),
  phone: Joi.string().min(1).max(50).required(),
  party_size: Joi.number().integer().min(1).required(),
  preferred_date_time: Joi.string().isoDate().required()
});
