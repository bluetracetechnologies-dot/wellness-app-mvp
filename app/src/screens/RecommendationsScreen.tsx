import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { colors, spacing, typography } from '../theme';
import { api, type Recommendation } from '../api/client';
import { useAuthStore } from '../store/authStore';
import type { TabScreenProps } from '../navigation/types';

const TREND_LABEL: Record<Recommendation['moodTrend'], string> = {
  improving: '📈 Improving',
  declining: '📉 Needs care',
  stable: '➡️ Steady',
  unknown: '✨ Getting started',
};

export function RecommendationsScreen({ navigation }: TabScreenProps<'Recommend'>) {
  const token = useAuthStore((s) => s.token);
  const [data, setData] = useState<Recommendation | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!token) return;
      api
        .getRecommendations(token)
        .then(setData)
        .catch((e) => setError((e as Error).message));
    }, [token]),
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        contentContainerStyle={styles.container}
        data={data?.items ?? []}
        keyExtractor={(m) => m.id}
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <Text style={styles.title}>For you</Text>
            {data && (
              <Card style={{ gap: spacing.xs }}>
                <Text style={styles.trend}>{TREND_LABEL[data.moodTrend]}</Text>
                <Text style={styles.reason}>{data.reason}</Text>
                {data.averageMood != null && (
                  <Text style={styles.avg}>Recent average mood: {data.averageMood} / 5</Text>
                )}
              </Card>
            )}
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Text style={styles.sectionTitle}>Suggested sessions</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('MeditationDetail', { id: item.id })}>
            <Card style={styles.item}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemMeta}>
                  {item.category} · {item.durationMin} min
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Card>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, gap: spacing.sm },
  title: { ...typography.h1, color: colors.text },
  sectionTitle: { ...typography.h3, color: colors.text, marginTop: spacing.sm },
  trend: { ...typography.h3, color: colors.primary },
  reason: { ...typography.body, color: colors.text },
  avg: { ...typography.caption, color: colors.textMuted },
  item: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  itemTitle: { ...typography.h3, color: colors.text },
  itemMeta: { ...typography.caption, color: colors.primary, textTransform: 'capitalize', marginTop: 2 },
  chevron: { fontSize: 28, color: colors.textMuted, paddingLeft: spacing.sm },
  error: { color: colors.danger },
});
