import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { colors, radius, spacing, typography } from '../theme';
import { api, type Meditation } from '../api/client';
import type { TabScreenProps } from '../navigation/types';

const CATEGORIES = ['all', 'calm', 'sleep', 'focus', 'energy', 'anxiety'] as const;

export function MeditationLibraryScreen({ navigation }: TabScreenProps<'Library'>) {
  const [items, setItems] = useState<Meditation[]>([]);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .listMeditations(category === 'all' ? undefined : category)
      .then((res) => active && setItems(res.meditations))
      .catch((e) => active && setError((e as Error).message));
    return () => {
      active = false;
    };
  }, [category]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        contentContainerStyle={styles.container}
        data={items}
        keyExtractor={(m) => m.id}
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <Text style={styles.title}>Meditation library</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chips}>
                {CATEGORIES.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
                    style={[styles.chip, category === c && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, category === c && styles.chipTextActive]}>
                      {c}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            {error ? <Text style={styles.error}>{error}</Text> : null}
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
                <Text style={styles.itemDesc} numberOfLines={2}>
                  {item.description}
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
  chips: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textMuted, textTransform: 'capitalize' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  item: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  itemTitle: { ...typography.h3, color: colors.text },
  itemMeta: { ...typography.caption, color: colors.primary, marginVertical: 2, textTransform: 'capitalize' },
  itemDesc: { ...typography.body, color: colors.textMuted },
  chevron: { fontSize: 28, color: colors.textMuted, paddingLeft: spacing.sm },
  error: { color: colors.danger },
});
