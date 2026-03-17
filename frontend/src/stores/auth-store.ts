import { create } from 'zustand';
import Cookies from 'js-cookie';
import { api } from '@/lib/api';
import type {
  User,
  LoginDto,
  RegisterDto,
  RegisterHostDto,
  AuthResponse,
  ApiResponse,
} from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (dto: LoginDto) => Promise<User>;
  register: (dto: RegisterDto) => Promise<User>;
  registerHost: (dto: RegisterHostDto) => Promise<void>;
  logout: () => Promise<void>;
  getMe: () => Promise<User>;
  setUser: (user: User) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (dto: LoginDto) => {
    const { data: res } = await api.post<ApiResponse<AuthResponse>>(
      '/auth/login',
      dto,
    );
    const { user, accessToken } = res.data;
    Cookies.set('accessToken', accessToken, { sameSite: 'lax' });
    set({ user, isAuthenticated: true, isLoading: false });
    return user;
  },

  register: async (dto: RegisterDto) => {
    const { data: res } = await api.post<ApiResponse<AuthResponse>>(
      '/auth/register',
      dto,
    );
    const { user, accessToken } = res.data;
    Cookies.set('accessToken', accessToken, { sameSite: 'lax' });
    set({ user, isAuthenticated: true, isLoading: false });
    return user;
  },

  registerHost: async (dto: RegisterHostDto) => {
    await api.post<ApiResponse<{ message: string }>>(
      '/auth/register-host',
      dto,
    );
    // Host registration typically requires admin approval,
    // so we don't auto-login.
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      Cookies.remove('accessToken');
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  getMe: async () => {
    try {
      set({ isLoading: true });
      const { data: res } = await api.get<ApiResponse<User>>('/auth/me');
      set({ user: res.data, isAuthenticated: true, isLoading: false });
      return res.data;
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
      throw new Error('Not authenticated');
    }
  },

  setUser: (user: User) => {
    set({ user, isAuthenticated: true, isLoading: false });
  },

  clearUser: () => {
    Cookies.remove('accessToken');
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
}));
