import Joi from 'joi';

export const updateProfileSchema = Joi.object({
  firstName: Joi.string().trim().min(1).max(100).optional(),
  lastName: Joi.string().trim().min(1).max(100).optional(),
  avatarUrl: Joi.string().uri().optional().allow(''),
  unitSystem: Joi.string().valid('METRIC', 'IMPERIAL').optional(),
});
