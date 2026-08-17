import { Request, Response } from 'express';
import { validate } from '../../libs/utils';
import { UnauthorizedError } from '../../libs/errors';
import { checkoutRequestSchema } from './checkout.validation';
import { processCheckout } from './checkout.service';

export const checkoutHandler = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    throw new UnauthorizedError();
  }
  const body = validate(checkoutRequestSchema, req.body);
  const result = await processCheckout({ ...body, userId: req.userId });
  res.status(200).json({ success: true, data: result });
};
