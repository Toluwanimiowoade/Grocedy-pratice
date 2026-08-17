import { Request, Response } from 'express';
import { validate } from '../../libs/utils';
import { paystackWebhookSchema } from './webhook.validation';
import { handlePaystackWebhook } from './webhook.service';

export const paystackWebhookHandler = async (req: Request, res: Response): Promise<void> => {
  const dto = validate(paystackWebhookSchema, req.body);
  const result = await handlePaystackWebhook(dto);
  res.status(200).json(result);
};
