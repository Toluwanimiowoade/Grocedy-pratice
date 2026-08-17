import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { validate } from '../../libs/utils';
import { ValidationError } from '../../libs/errors';
import { listProductsSchema } from './products.validation';
import { getProduct, listProducts } from './products.service';

export const listProductsHandler = async (req: Request, res: Response): Promise<void> => {
  const query = validate(listProductsSchema, req.query);
  const result = await listProducts(query);
  res.status(200).json({ success: true, data: result });
};

export const getProductHandler = async (req: Request, res: Response): Promise<void> => {
  const id = String(req.params.id ?? '');
  if (!Types.ObjectId.isValid(id)) {
    throw new ValidationError('Invalid product id');
  }
  const result = await getProduct(id);
  res.status(200).json({ success: true, data: result });
};
