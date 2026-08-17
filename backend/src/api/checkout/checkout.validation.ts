import Joi from 'joi';
import { CheckoutRequestDto } from './checkout.dto';

const objectId = Joi.string()
  .regex(/^[0-9a-fA-F]{24}$/)
  .messages({ 'string.pattern.base': '{{#label}} must be a valid ObjectId' });

export const checkoutRequestSchema = Joi.object<CheckoutRequestDto>({
  productId: objectId.required().label('productId'),
  quantity: Joi.number().integer().positive().required().label('quantity'),
});
