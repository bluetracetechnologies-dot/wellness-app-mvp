import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { colors, MOOD_LABELS, spacing, typography } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useMoodStore } from '../store/moodStore';
import type { TabScreenProps } from '../navigation/types';

export function HomeScreen({ navigation }: TabScreenProps<'Home'>) {
  const { user } = useAuthStore();
  const token = useAuthStore((s) => s.token);
  const { entries, refresh, averageMood, streak } = useMoodStore();

  useEffect(() => {
    if (token) refresh(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const avg = averageMood();
  const avgLabel = avg ? MOOD_LABELS[Math.round(avg) - 1] : '—';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.greeting}>Hi {user?.name ?? 'there'} 👋</Text>
        <Text style={styles.subtitle}>Here is your wellbeing snapshot.</Text>

        <View style={styles.statsRow}>
          <Card style={styles.stat}>
            <Text style={styles.statValue}>{streak()}</Text>
            <Text style={styles.statLabel}>day streak</Text>
          </Card>
          <Card style={styles.stat}>
            <Text style={styles.statValue}>{entries.length}</Text>
            <Text style={styles.statLabel}>check-ins</Text>
          </Card>
          <Card style={styles.stat}>
            <Text style={styles.statValue}>{avg ?? '—'}</Text>
            <Text style={styles.statLabel}>{avgLabel}</Text>
          </Card>
        </View>

        <Card style={styles.cta}>
          <Text style={styles.cardTitle}>How are you feeling right now?</Text>
          <Text style={styles.cardBody}>
            Log a quick mood check-in — it takes ten seconds.
          </Text>
          <Button title="Log my mood" onPress={() => navigation.navigate('Mood')} />
        </Card>

        <Card style={styles.cta}>
          <Text style={styles.cardTitle}>Recommended for you</Text>
          <Text style={styles.cardBody}>
            See meditation sessions matched to your recent mood trend.
          </Text>
          <Button
            title="View recommendations"
            variant="secondary"
            onPress={() => navigation.navigate('Recommend')}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, gap: spacing.md },
  greeting: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted },
  statsRow: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { ...typography.h2, color: colors.primary },
  statLabel: { ...typography.caption, color: colors.textMuted, textAlign: 'center' },
  cta: { gap: spacing.sm },
  cardTitle: { ...typography.h3, color: colors.text },
  cardBody: { ...typography.body, color: colors.textMuted },
});
