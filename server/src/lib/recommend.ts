import type { Meditation, MoodEntry } from './store.js';

export interface Recommendation {
  moodTrend: 'improving' | 'declining' | 'stable' | 'unknown';
  averageMood: number | null;
  reason: string;
  items: Meditation[];
}

// Map a dominant emotional need to the meditation categories that help it.
const CATEGORY_PRIORITY: Record<string, Meditation['category'][]> = {
  low: ['calm', 'anxiety', 'energy'],
  neutral: ['focus', 'calm', 'energy'],
  good: ['focus', 'energy', 'sleep'],
};

/**
 * Rules-based personalised recommendation engine.
 *
 * Looks at the user's most recent mood entries and:
 *  - computes an average mood (1..5) over a recent window,
 *  - detects the trend by comparing the newer half vs the older half,
 *  - selects meditation categories appropriate to the current state.
 *
 * This is intentionally transparent (no ML) so the behaviour is easy to
 * explain to a client and easy to unit test.
 */
export function recommend(
  moods: MoodEntry[],
  meditations: Meditation[],
  windowSize = 5,
): Recommendation {
  if (moods.length === 0) {
    // Cold start: gentle, broadly useful content.
    const items = meditations
      .filter((m) => ['calm', 'focus'].includes(m.category))
      .slice(0, 3);
    return {
      moodTrend: 'unknown',
      averageMood: null,
      reason: 'No mood history yet — starting you with some popular calming and focus sessions.',
      items,
    };
  }

  // Newest first.
  const sorted = [...moods].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const recent = sorted.slice(0, windowSize);
  const average =
    recent.reduce((sum, m) => sum + m.mood, 0) / recent.length;

  // Trend: compare newer half vs older half of the recent window.
  let trend: Recommendation['moodTrend'] = 'stable';
  if (recent.length >= 2) {
    const mid = Math.floor(recent.length / 2);
    const newer = recent.slice(0, mid || 1);
    const older = recent.slice(mid || 1);
    const newerAvg = newer.reduce((s, m) => s + m.mood, 0) / newer.length;
    const olderAvg = older.reduce((s, m) => s + m.mood, 0) / older.length;
    if (newerAvg - olderAvg > 0.5) trend = 'improving';
    else if (olderAvg - newerAvg > 0.5) trend = 'declining';
  } else {
    trend = 'stable';
  }

  const bucket = average <= 2.5 ? 'low' : average <= 3.5 ? 'neutral' : 'good';
  const priority = CATEGORY_PRIORITY[bucket];

  // Rank meditations by category priority, then by shorter duration first
  // (easier to start when you feel low).
  const ranked = [...meditations].sort((a, b) => {
    const pa = priority.indexOf(a.category);
    const pb = priority.indexOf(b.category);
    const ra = pa === -1 ? 99 : pa;
    const rb = pb === -1 ? 99 : pb;
    if (ra !== rb) return ra - rb;
    return a.durationMin - b.durationMin;
  });

  const reasonByBucket: Record<string, string> = {
    low: 'Your recent moods have been low — here are calming and grounding sessions to help you reset.',
    neutral: 'Your mood has been steady — a mix of focus and calm to keep you balanced.',
    good: 'You have been feeling good — sessions to help you stay focused and channel your energy.',
  };

  return {
    moodTrend: trend,
    averageMood: Number(average.toFixed(2)),
    reason: reasonByBucket[bucket],
    items: ranked.slice(0, 3),
  };
}
