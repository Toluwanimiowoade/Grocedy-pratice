import { useMutation } from '@tanstack/react-query';
import { api, unwrap } from '../lib/api';
import type { InitiatePaymentResponse } from '../types/api';

export const useInitiatePayment = () =>
  useMutation({
    mutationFn: async (body: { amount: number }) =>
      unwrap<InitiatePaymentResponse>(await api.post('/payments/initiate', body)),
  });
