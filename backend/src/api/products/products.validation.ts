import Joi from 'joi';
import { ListProductsQuery } from './products.dto';

export const listProductsSchema = Joi.object<ListProductsQuery>({
  search: Joi.string().trim().max(100).optional().allow(''),
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
});
