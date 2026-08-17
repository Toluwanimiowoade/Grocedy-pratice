import { useQuery } from '@tanstack/react-query';
import { api, unwrap } from '../lib/api';
import { useAuthStore } from '../stores/auth.store';
import type { ListTransactionsResponse } from '../types/api';

interface UseTransactionsArgs {
  page?: number;
  pageSize?: number;
}

export const useTransactions = (args: UseTransactionsArgs = {}) => {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ['transactions', args],
    queryFn: async () =>
      unwrap<ListTransactionsResponse>(
        await api.get('/transactions', { params: args }),
      ),
    enabled: Boolean(token),
  });
};
