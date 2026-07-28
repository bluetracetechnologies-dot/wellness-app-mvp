import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { MoodPicker } from '../components/MoodPicker';
import { colors, MOOD_LABELS, radius, spacing, typography } from '../theme';
import { useAuthStore } from '../store/authStore';
import { useMoodStore } from '../store/moodStore';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MoodTrackerScreen() {
  const token = useAuthStore((s) => s.token);
  const { entries, refresh, addMood, loading } = useMoodStore();
  const [mood, setMood] = useState<number | null>(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (token) refresh(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const save = async () => {
    if (!token || mood == null) return;
    const ok = await addMood(token, mood, note.trim());
    if (ok) {
      setMood(null);
      setNote('');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        contentContainerStyle={styles.container}
        data={entries}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <Text style={styles.title}>Mood tracker</Text>
            <Card style={{ gap: spacing.md }}>
              <Text style={styles.label}>How do you feel?</Text>
              <MoodPicker value={mood} onChange={setMood} />
              <TextInput
                style={styles.input}
                placeholder="Add a note (optional)"
                placeholderTextColor={colors.textMuted}
                value={note}
                onChangeText={setNote}
                multiline
              />
              <Button title="Save check-in" onPress={save} disabled={mood == null} loading={loading} />
            </Card>
            <Text style={styles.sectionTitle}>History</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.entry}>
            <View
              style={[styles.dot, { backgroundColor: colors.moodColors[item.mood - 1] }]}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.entryMood}>{MOOD_LABELS[item.mood - 1]}</Text>
              {item.note ? <Text style={styles.entryNote}>{item.note}</Text> : null}
              <Text style={styles.entryDate}>{formatDate(item.createdAt)}</Text>
            </View>
          </Card>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No check-ins yet. Log your first mood above.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, gap: spacing.sm },
  title: { ...typography.h1, color: colors.text },
  sectionTitle: { ...typography.h3, color: colors.text, marginTop: spacing.sm },
  label: { ...typography.h3, color: colors.text },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    color: colors.text,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  entry: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  dot: { width: 14, height: 14, borderRadius: 7 },
  entryMood: { ...typography.h3, color: colors.text },
  entryNote: { ...typography.body, color: colors.textMuted },
  entryDate: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.lg },
});
