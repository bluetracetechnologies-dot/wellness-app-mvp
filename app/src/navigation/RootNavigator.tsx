import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors } from '../theme';
import type { RootStackParamList, TabParamList } from './types';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { MoodTrackerScreen } from '../screens/MoodTrackerScreen';
import { MeditationLibraryScreen } from '../screens/MeditationLibraryScreen';
import { MeditationDetailScreen } from '../screens/MeditationDetailScreen';
import { PlayerScreen } from '../screens/PlayerScreen';
import { RecommendationsScreen } from '../screens/RecommendationsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, string> = {
  Home: '🏠',
  Mood: '📊',
  Library: '🧘',
  Recommend: '✨',
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 18, color }}>{TAB_ICONS[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Mood" component={MoodTrackerScreen} options={{ title: 'Mood' }} />
      <Tab.Screen name="Library" component={MeditationLibraryScreen} options={{ title: 'Library' }} />
      <Tab.Screen name="Recommend" component={RecommendationsScreen} options={{ title: 'For You' }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerTintColor: colors.text }}>
        <Stack.Screen
          name="Onboarding"
          component={OnboardingScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="MeditationDetail"
          component={MeditationDetailScreen}
          options={{ title: 'Session' }}
        />
        <Stack.Screen name="Player" component={PlayerScreen} options={{ title: 'Now Playing' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
