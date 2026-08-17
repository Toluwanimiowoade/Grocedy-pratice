import { Request, Response } from 'express';
import { validate } from '../../libs/utils';
import { UnauthorizedError } from '../../libs/errors';
import { initiatePaymentSchema } from './payments.validation';
import { initiatePayment } from './payments.service';

export const initiatePaymentHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) throw new UnauthorizedError();
  const body = validate(initiatePaymentSchema, req.body);
  const result = await initiatePayment(req.userId, body);
  res.status(200).json({ success: true, data: result });
};
