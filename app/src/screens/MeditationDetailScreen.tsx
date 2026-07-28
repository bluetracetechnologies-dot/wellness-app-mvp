import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { colors, radius, spacing, typography } from '../theme';
import { api, type Meditation } from '../api/client';
import type { RootStackScreenProps } from '../navigation/types';

export function MeditationDetailScreen({
  route,
  navigation,
}: RootStackScreenProps<'MeditationDetail'>) {
  const { id } = route.params;
  const [item, setItem] = useState<Meditation | null>(null);

  useEffect(() => {
    api.getMeditation(id).then((res) => setItem(res.meditation)).catch(() => setItem(null));
  }, [id]);

  if (!item) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.loading}>Loading…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.duration}>{item.durationMin} minutes</Text>
        </View>
        <Card>
          <Text style={styles.desc}>{item.description}</Text>
        </Card>
        <View style={styles.tags}>
          {item.tags.map((t) => (
            <View key={t} style={styles.tag}>
              <Text style={styles.tagText}>#{t}</Text>
            </View>
          ))}
        </View>
        <Button title="▶  Start session" onPress={() => navigation.navigate('Player', { id: item.id })} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, gap: spacing.md },
  loading: { ...typography.body, color: colors.textMuted, padding: spacing.lg },
  header: { gap: spacing.xs },
  category: { ...typography.caption, color: colors.primary, textTransform: 'uppercase', letterSpacing: 1 },
  title: { ...typography.h1, color: colors.text },
  duration: { ...typography.body, color: colors.textMuted },
  desc: { ...typography.body, color: colors.text, lineHeight: 22 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  tagText: { ...typography.caption, color: colors.textMuted },
});
