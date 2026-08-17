import { useQuery } from '@tanstack/react-query';
import { api, unwrap } from '../lib/api';
import type { ListProductsResponse, Product } from '../types/api';

interface UseProductsArgs {
  search?: string;
  page?: number;
  pageSize?: number;
}

export const useProducts = (args: UseProductsArgs = {}) =>
  useQuery({
    queryKey: ['products', args],
    queryFn: async () =>
      unwrap<ListProductsResponse>(await api.get('/products', { params: args })),
  });

export const useProduct = (id: string | undefined) =>
  useQuery({
    queryKey: ['products', id],
    queryFn: async () => unwrap<Product>(await api.get(`/products/${id}`)),
    enabled: Boolean(id),
  });
