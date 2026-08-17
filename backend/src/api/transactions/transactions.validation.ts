import Joi from 'joi';
import { ListTransactionsQuery } from './transactions.dto';

export const listTransactionsSchema = Joi.object<ListTransactionsQuery>({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
});
