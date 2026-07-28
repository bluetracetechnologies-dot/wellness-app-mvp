import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '../theme';
import { api, type Meditation } from '../api/client';
import type { RootStackScreenProps } from '../navigation/types';

// Mock audio player. A real build would use `expo-av`/`expo-audio` to stream
// `meditation.audioUrl`; here we simulate playback with a timer so the UX and
// navigation can be demonstrated without bundling audio assets.
export function PlayerScreen({ route }: RootStackScreenProps<'Player'>) {
  const { id } = route.params;
  const [item, setItem] = useState<Meditation | null>(null);
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    api.getMeditation(id).then((res) => setItem(res.meditation)).catch(() => setItem(null));
  }, [id]);

  const total = (item?.durationMin ?? 1) * 60;

  useEffect(() => {
    if (playing) {
      timer.current = setInterval(() => {
        setElapsed((e) => (e + 1 >= total ? 0 : e + 1));
      }, 1000);
    }
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, total]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const progress = total ? elapsed / total : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.artwork}>
          <Text style={styles.artEmoji}>🧘</Text>
        </View>
        <Text style={styles.title}>{item?.title ?? 'Session'}</Text>
        <Text style={styles.subtitle}>{item?.category ?? ''}</Text>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <View style={styles.times}>
          <Text style={styles.time}>{fmt(elapsed)}</Text>
          <Text style={styles.time}>{fmt(total)}</Text>
        </View>

        <Pressable style={styles.playButton} onPress={() => setPlaying((p) => !p)}>
          <Text style={styles.playIcon}>{playing ? '⏸' : '▶'}</Text>
        </Pressable>
        <Text style={styles.hint}>
          Demo player — audio streaming is stubbed for the MVP.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  artwork: {
    width: 200,
    height: 200,
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  artEmoji: { fontSize: 80 },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, textTransform: 'capitalize' },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginTop: spacing.lg,
    overflow: 'hidden',
  },
  progressFill: { height: 6, backgroundColor: colors.primary },
  times: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
  time: { ...typography.caption, color: colors.textMuted },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  playIcon: { fontSize: 30, color: '#fff' },
  hint: { ...typography.caption, color: colors.textMuted, marginTop: spacing.md, textAlign: 'center' },
});
