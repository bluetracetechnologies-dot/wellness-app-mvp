import { create } from 'zustand';
import { api, type MoodEntry } from '../api/client';
import { computeAverage, computeStreak } from './moodStats';

export { computeAverage, computeStreak };

interface MoodState {
  entries: MoodEntry[];
  loading: boolean;
  error: string | null;
  refresh: (token: string) => Promise<void>;
  addMood: (token: string, mood: number, note: string) => Promise<boolean>;
  // Pure selector helpers (also unit-tested independently below).
  averageMood: () => number | null;
  streak: () => number;
}

export const useMoodStore = create<MoodState>((set, get) => ({
  entries: [],
  loading: false,
  error: null,

  refresh: async (token) => {
    set({ loading: true, error: null });
    try {
      const res = await api.listMoods(token);
      set({ entries: res.moods, loading: false });
    } catch (err) {
      set({ loading: false, error: (err as Error).message });
    }
  },

  addMood: async (token, mood, note) => {
    set({ loading: true, error: null });
    try {
      const res = await api.createMood(token, mood, note);
      set({ entries: [res.mood, ...get().entries], loading: false });
      return true;
    } catch (err) {
      set({ loading: false, error: (err as Error).message });
      return false;
    }
  },

  averageMood: () => computeAverage(get().entries),
  streak: () => computeStreak(get().entries),
}));
