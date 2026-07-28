import { describe, it, expect } from 'vitest';
import { recommend } from '../src/lib/recommend.js';
import type { Meditation, MoodEntry } from '../src/lib/store.js';

const meds: Meditation[] = [
  { id: 'c', title: 'Calm', category: 'calm', durationMin: 5, description: '', audioUrl: 'https://x/c.mp3', tags: [] },
  { id: 'a', title: 'Anxiety', category: 'anxiety', durationMin: 8, description: '', audioUrl: 'https://x/a.mp3', tags: [] },
  { id: 'f', title: 'Focus', category: 'focus', durationMin: 10, description: '', audioUrl: 'https://x/f.mp3', tags: [] },
  { id: 'e', title: 'Energy', category: 'energy', durationMin: 6, description: '', audioUrl: 'https://x/e.mp3', tags: [] },
  { id: 's', title: 'Sleep', category: 'sleep', durationMin: 15, description: '', audioUrl: 'https://x/s.mp3', tags: [] },
];

function mood(mood: number, daysAgo: number): MoodEntry {
  return {
    id: `m${daysAgo}`,
    userId: 'u1',
    mood: mood as MoodEntry['mood'],
    note: '',
    createdAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  };
}

describe('recommend', () => {
  it('handles cold start with no mood history', () => {
    const r = recommend([], meds);
    expect(r.moodTrend).toBe('unknown');
    expect(r.averageMood).toBeNull();
    expect(r.items.length).toBeGreaterThan(0);
  });

  it('prioritises calming content when recent moods are low', () => {
    const moods = [mood(1, 1), mood(2, 2), mood(2, 3)];
    const r = recommend(moods, meds);
    expect(r.averageMood).toBeLessThanOrEqual(2.5);
    // top item should be a calming/anxiety category for low mood
    expect(['calm', 'anxiety']).toContain(r.items[0].category);
  });

  it('prioritises focus/energy content when moods are good', () => {
    const moods = [mood(5, 1), mood(4, 2), mood(5, 3)];
    const r = recommend(moods, meds);
    expect(r.averageMood).toBeGreaterThan(3.5);
    expect(['focus', 'energy']).toContain(r.items[0].category);
  });

  it('detects an improving trend', () => {
    // newest first window: [5,5,1,1] -> newer avg high, older low => improving
    const moods = [mood(5, 1), mood(5, 2), mood(1, 3), mood(1, 4)];
    const r = recommend(moods, meds);
    expect(r.moodTrend).toBe('improving');
  });

  it('detects a declining trend', () => {
    const moods = [mood(1, 1), mood(1, 2), mood(5, 3), mood(5, 4)];
    const r = recommend(moods, meds);
    expect(r.moodTrend).toBe('declining');
  });
});
