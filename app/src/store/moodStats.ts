// Pure, dependency-free mood analytics helpers. Kept separate from the
// zustand store (which imports React Native / the API client) so they can be
// unit-tested in isolation without a native runtime.

export interface MoodLike {
  mood: number;
}
export interface DatedLike {
  createdAt: string;
}

// Average of mood values (1..5), rounded to 2 dp, or null when empty.
export function computeAverage(entries: MoodLike[]): number | null {
  if (entries.length === 0) return null;
  const sum = entries.reduce((acc, e) => acc + e.mood, 0);
  return Number((sum / entries.length).toFixed(2));
}

// Count of consecutive days (ending today or yesterday) with >=1 entry.
export function computeStreak(entries: DatedLike[], now: Date = new Date()): number {
  if (entries.length === 0) return 0;
  const days = new Set(entries.map((e) => new Date(e.createdAt).toISOString().slice(0, 10)));
  let streak = 0;
  const cursor = new Date(now);
  const todayKey = cursor.toISOString().slice(0, 10);
  if (!days.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!days.has(cursor.toISOString().slice(0, 10))) return 0;
  }
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
