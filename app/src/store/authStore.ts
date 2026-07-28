import { create } from 'zustand';
import { api, type ApiUser } from '../api/client';

interface AuthState {
  token: string | null;
  user: ApiUser | null;
  loading: boolean;
  error: string | null;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  loading: false,
  error: null,

  signup: async (email, password, name) => {
    set({ loading: true, error: null });
    try {
      const res = await api.signup(email, password, name);
      set({ token: res.token, user: res.user, loading: false });
      return true;
    } catch (err) {
      set({ loading: false, error: (err as Error).message });
      return false;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.login(email, password);
      set({ token: res.token, user: res.user, loading: false });
      return true;
    } catch (err) {
      set({ loading: false, error: (err as Error).message });
      return false;
    }
  },

  logout: () => set({ token: null, user: null, error: null }),
}));
