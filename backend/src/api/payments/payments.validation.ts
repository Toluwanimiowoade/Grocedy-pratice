import Joi from 'joi';
import { InitiatePaymentRequestDto } from './payments.dto';

export const initiatePaymentSchema = Joi.object<InitiatePaymentRequestDto>({
  amount: Joi.number().integer().min(100).max(10_000_000).required().label('amount'),
});
