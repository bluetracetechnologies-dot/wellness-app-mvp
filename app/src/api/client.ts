import { API_URL } from '../config';

export interface ApiUser {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: ApiUser;
}

export interface MoodEntry {
  id: string;
  userId: string;
  mood: number;
  note: string;
  createdAt: string;
}

export interface Meditation {
  id: string;
  title: string;
  category: 'calm' | 'sleep' | 'focus' | 'energy' | 'anxiety';
  durationMin: number;
  description: string;
  audioUrl: string;
  tags: string[];
}

export interface Recommendation {
  moodTrend: 'improving' | 'declining' | 'stable' | 'unknown';
  averageMood: number | null;
  reason: string;
  items: Meditation[];
}

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new ApiError(res.status, data?.error ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  signup: (email: string, password: string, name: string) =>
    request<AuthResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  listMoods: (token: string) =>
    request<{ moods: MoodEntry[] }>('/api/moods', {}, token),

  createMood: (token: string, mood: number, note: string) =>
    request<{ mood: MoodEntry }>(
      '/api/moods',
      { method: 'POST', body: JSON.stringify({ mood, note }) },
      token,
    ),

  listMeditations: (category?: string) =>
    request<{ meditations: Meditation[] }>(
      `/api/meditations${category ? `?category=${category}` : ''}`,
    ),

  getMeditation: (id: string) =>
    request<{ meditation: Meditation }>(`/api/meditations/${id}`),

  getRecommendations: (token: string) =>
    request<Recommendation>('/api/recommendations', {}, token),
};

export { ApiError };
