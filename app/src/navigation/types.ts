import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

// Bottom tabs available after onboarding/auth.
export type TabParamList = {
  Home: undefined;
  Mood: undefined;
  Library: undefined;
  Recommend: undefined;
};

// Root stack: onboarding -> main tabs -> pushed detail/player screens.
export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  MeditationDetail: { id: string };
  Player: { id: string };
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;
