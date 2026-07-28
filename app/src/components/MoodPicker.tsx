import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, MOOD_LABELS, radius, spacing } from '../theme';

const EMOJIS = ['😢', '😕', '😐', '🙂', '😄'];

export function MoodPicker({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (mood: number) => void;
}) {
  return (
    <View style={styles.row}>
      {EMOJIS.map((emoji, idx) => {
        const mood = idx + 1;
        const selected = value === mood;
        return (
          <Pressable
            key={mood}
            accessibilityRole="button"
            accessibilityLabel={MOOD_LABELS[idx]}
            onPress={() => onChange(mood)}
            style={[
              styles.item,
              { borderColor: colors.moodColors[idx] },
              selected && { backgroundColor: colors.moodColors[idx] },
            ]}
          >
            <Text style={styles.emoji}>{emoji}</Text>
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {MOOD_LABELS[idx]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.xs },
  item: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 2,
  },
  emoji: { fontSize: 24 },
  label: { fontSize: 10, color: colors.textMuted, marginTop: 2, textAlign: 'center' },
  labelSelected: { color: '#fff', fontWeight: '600' },
});
