import Joi from 'joi';
import { PaystackWebhookDto } from './webhook.dto';

const objectId = Joi.string()
  .regex(/^[0-9a-fA-F]{24}$/)
  .messages({ 'string.pattern.base': '{{#label}} must be a valid ObjectId' });

export const paystackWebhookSchema = Joi.object<PaystackWebhookDto>({
  event: Joi.string().required().label('event'),
  data: Joi.object({
    reference: Joi.string().required().label('data.reference'),
    amount: Joi.number().positive().required().label('data.amount'),
    status: Joi.string().optional(),
    metadata: Joi.object({
      userId: objectId.required().label('data.metadata.userId'),
    })
      .required()
      .unknown(true),
  })
    .required()
    .unknown(true),
}).unknown(true);
