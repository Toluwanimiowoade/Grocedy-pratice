import { productRepository } from '../../libs/repositories';
import { NotFoundError } from '../../libs/errors';
import { IProduct } from '../../libs/types/product';
import { HydratedDocument } from 'mongoose';
import { ListProductsQuery, ListProductsResponse, ProductDto } from './products.dto';

const toDto = (doc: HydratedDocument<IProduct>): ProductDto => ({
  id: String(doc._id),
  title: doc.title,
  price: doc.price,
  stock: doc.stock,
  createdAt: doc.createdAt,
});

export const listProducts = async (query: ListProductsQuery): Promise<ListProductsResponse> => {
  const { items, total, page, pageSize } = await productRepository.list(query);
  return {
    items: items.map(toDto),
    total,
    page,
    pageSize,
  };
};

export const getProduct = async (id: string): Promise<ProductDto> => {
  const product = await productRepository.findById(id);
  if (!product) {
    throw new NotFoundError('Product not found');
  }
  return toDto(product);
};
