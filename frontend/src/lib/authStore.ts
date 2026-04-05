import { create } from 'zustand';
import { User } from '@/types';
import { authApi } from '@/lib/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  loadFromStorage: () => void;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,

  setAuth: (user, token) => {
    localStorage.setItem('vc_token', token);
    localStorage.setItem('vc_user', JSON.stringify(user));
    set({ user, token, isLoading: false });
  },

  logout: () => {
    localStorage.removeItem('vc_token');
    localStorage.removeItem('vc_user');
    set({ user: null, token: null, isLoading: false });
  },

  loadFromStorage: () => {
    const token = localStorage.getItem('vc_token');
    const userStr = localStorage.getItem('vc_user');
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        set({ user, token, isLoading: false });
      } catch {
        set({ isLoading: false });
      }
    } else {
      set({ isLoading: false });
    }
  },

  refreshUser: async () => {
    try {
      const res = await authApi.me();
      const user = res.data.user;
      localStorage.setItem('vc_user', JSON.stringify(user));
      set({ user });
    } catch {
      get().logout();
    }
  },
}));
