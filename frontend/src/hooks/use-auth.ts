import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import type {
  User,
  LoginDto,
  RegisterDto,
  RegisterHostDto,
  AuthResponse,
  ApiResponse,
} from '@/types';

// ─── Query Keys ──────────────────────────────────────────────

export const authKeys = {
  me: ['auth', 'me'] as const,
};

// ─── useMe ───────────────────────────────────────────────────

export function useMe() {
  const { setUser, clearUser } = useAuthStore();

  return useQuery<User>({
    queryKey: authKeys.me,
    queryFn: async () => {
      const { data: res } = await api.get<ApiResponse<User>>('/auth/me');
      setUser(res.data);
      return res.data;
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    meta: {
      onSettled: (_data: unknown, error: unknown) => {
        if (error) clearUser();
      },
    },
  });
}

// ─── useLogin ────────────────────────────────────────────────

export function useLogin() {
  const queryClient = useQueryClient();
  const { login } = useAuthStore();

  return useMutation<User, Error, LoginDto>({
    mutationFn: (dto) => login(dto),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me, user);
    },
  });
}

// ─── useRegister ─────────────────────────────────────────────

export function useRegister() {
  const queryClient = useQueryClient();
  const { register } = useAuthStore();

  return useMutation<User, Error, RegisterDto>({
    mutationFn: (dto) => register(dto),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me, user);
    },
  });
}

// ─── useRegisterHost ─────────────────────────────────────────

export function useRegisterHost() {
  const { registerHost } = useAuthStore();

  return useMutation<void, Error, RegisterHostDto>({
    mutationFn: (dto) => registerHost(dto),
  });
}

// ─── useLogout ───────────────────────────────────────────────

export function useLogout() {
  const queryClient = useQueryClient();
  const { logout } = useAuthStore();

  return useMutation<void, Error, void>({
    mutationFn: () => logout(),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authKeys.me });
      queryClient.clear();
    },
  });
}

// ─── useRefreshToken ─────────────────────────────────────────

export function useRefreshToken() {
  return useMutation<AuthResponse, Error, void>({
    mutationFn: async () => {
      const { data: res } = await api.post<ApiResponse<AuthResponse>>(
        '/auth/refresh',
      );
      return res.data;
    },
  });
}
