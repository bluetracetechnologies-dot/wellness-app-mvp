import { Platform } from 'react-native';

// Base URL for the backend API. Android emulators reach the host machine via
// 10.0.2.2; iOS simulator and web can use localhost. Override with the
// EXPO_PUBLIC_API_URL env var (read at build time by Expo).
const fallback =
  Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? fallback;
