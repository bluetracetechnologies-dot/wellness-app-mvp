import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Local daily mood-check reminder. Uses Expo's local notification scheduler –
// no push server required. Falls back gracefully on web where notifications
// are unavailable.
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleDailyReminder(hour = 20, minute = 0): Promise<string | null> {
  if (Platform.OS === 'web') return null;
  await Notifications.cancelAllScheduledNotificationsAsync();
  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'How are you feeling?',
      body: 'Take a moment to log your mood and check in with yourself.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function cancelReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
