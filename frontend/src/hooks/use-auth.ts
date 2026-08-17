import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from '../lib/api';
import { useAuthStore } from '../stores/auth.store';
import type { AuthResponse, MeResponse } from '../types/api';

export const useSignup = () => {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: async (body: { name: string; email: string; password: string }) =>
      unwrap<AuthResponse>(await api.post('/auth/signup', body)),
    onSuccess: (data) => setAuth(data.token, data.user),
  });
};

export const useLogin = () => {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: async (body: { email: string; password: string }) =>
      unwrap<AuthResponse>(await api.post('/auth/login', body)),
    onSuccess: (data) => setAuth(data.token, data.user),
  });
};

export const useMe = () => {
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ['me'],
    queryFn: async () => unwrap<MeResponse>(await api.get('/auth/me')),
    enabled: Boolean(token),
  });
};

export const useLogout = () => {
  const clear = useAuthStore((s) => s.clear);
  const queryClient = useQueryClient();
  return () => {
    clear();
    queryClient.clear();
  };
};
