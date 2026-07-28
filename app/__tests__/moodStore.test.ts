import { computeAverage, computeStreak } from '../src/store/moodStats';

describe('computeAverage', () => {
  it('returns null for an empty list', () => {
    expect(computeAverage([])).toBeNull();
  });

  it('averages mood values', () => {
    expect(computeAverage([{ mood: 2 }, { mood: 4 }])).toBe(3);
    expect(computeAverage([{ mood: 1 }, { mood: 2 }, { mood: 2 }])).toBeCloseTo(1.67, 2);
  });
});

describe('computeStreak', () => {
  const iso = (d: Date) => d.toISOString();
  const daysAgo = (n: number, base: Date) => {
    const d = new Date(base);
    d.setDate(d.getDate() - n);
    return d;
  };

  it('returns 0 with no entries', () => {
    expect(computeStreak([])).toBe(0);
  });

  it('counts consecutive days including today', () => {
    const now = new Date('2026-01-10T12:00:00.000Z');
    const entries = [
      { createdAt: iso(daysAgo(0, now)) },
      { createdAt: iso(daysAgo(1, now)) },
      { createdAt: iso(daysAgo(2, now)) },
    ];
    expect(computeStreak(entries, now)).toBe(3);
  });

  it('breaks the streak when a day is missed', () => {
    const now = new Date('2026-01-10T12:00:00.000Z');
    const entries = [
      { createdAt: iso(daysAgo(0, now)) },
      { createdAt: iso(daysAgo(2, now)) }, // gap at day 1
    ];
    expect(computeStreak(entries, now)).toBe(1);
  });

  it('allows a streak that ends yesterday', () => {
    const now = new Date('2026-01-10T12:00:00.000Z');
    const entries = [{ createdAt: iso(daysAgo(1, now)) }, { createdAt: iso(daysAgo(2, now)) }];
    expect(computeStreak(entries, now)).toBe(2);
  });
});
