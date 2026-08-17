import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from '../lib/api';
import type { CheckoutResponse } from '../types/api';

export const useCheckout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { productId: string; quantity: number }) =>
      unwrap<CheckoutResponse>(await api.post('/checkout', body)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};
