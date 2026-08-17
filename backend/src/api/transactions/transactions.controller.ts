import { Request, Response } from 'express';
import { validate } from '../../libs/utils';
import { UnauthorizedError } from '../../libs/errors';
import { listTransactionsSchema } from './transactions.validation';
import { listTransactions } from './transactions.service';

export const listTransactionsHandler = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.userId) throw new UnauthorizedError();
  const query = validate(listTransactionsSchema, req.query);
  const result = await listTransactions(req.userId, query);
  res.status(200).json({ success: true, data: result });
};
