import { describe, expect, it } from 'vitest';

import {
  bestWeekday,
  gardenColor,
  gardenWeeks,
  insightProgress,
  startOfWeek,
  tagMoods,
  weeklyRhythm,
} from './journalGame';

const local = (month: number, day: number, hour = 12) => new Date(2026, month, day, hour);
const entry = (date: Date, mood?: string, tags?: string[]) => ({ createdAt: date, mood, tags });

describe('weeklyRhythm', () => {
  // Thursday 12 Nov 2026; the week starts on Monday 9 Nov.
  const now = local(10, 12, 18);

  it('counts written days this week and marks today and the future', () => {
    const rhythm = weeklyRhythm(
      [entry(local(10, 9)), entry(local(10, 9, 20)), entry(local(10, 11))],
      now,
      3
    );
    expect(rhythm.written).toBe(2);
    expect(rhythm.met).toBe(false);
    expect(rhythm.days[3]?.today).toBe(true);
    expect(rhythm.days[4]?.future).toBe(true);
  });

  it('counts weeks in a row that reached the goal', () => {
    const entries = [
      // This week: 2 days
      entry(local(10, 9)),
      entry(local(10, 10)),
      // Last week: 2 days
      entry(local(10, 2)),
      entry(local(10, 4)),
      // Two weeks ago: 1 day, breaks the run
      entry(local(9, 27)),
    ];
    expect(weeklyRhythm(entries, now, 2).weeksInRow).toBe(2);
    expect(weeklyRhythm(entries, now, 3).weeksInRow).toBe(0);
  });

  it('respects a Sunday week start', () => {
    expect(startOfWeek(now, 0).getDay()).toBe(0);
    expect(startOfWeek(now, 1).getDate()).toBe(9);
  });
});

describe('gardenWeeks', () => {
  it('lays out weeks oldest first, each day coloured by its latest mood', () => {
    const now = local(10, 12);
    const weeks = gardenWeeks(
      [
        entry(local(10, 10, 9), 'sad'),
        entry(local(10, 10, 21), 'happy'),
        entry(local(10, 11), undefined),
      ],
      now,
      4
    );
    expect(weeks).toHaveLength(4);
    const thisWeek = weeks[3] ?? [];
    expect(thisWeek[0]?.key).toBe('2026-11-09');
    expect(thisWeek[1]?.mood).toBe('happy');
    expect(thisWeek[2]?.written).toBe(true);
    expect(thisWeek[2]?.mood).toBe(null);
    expect(thisWeek[6]?.future).toBe(true);
    expect(gardenColor(thisWeek[1]!)).toBe('#facc15');
    expect(gardenColor(thisWeek[2]!)).toBe('#84cc16');
    expect(gardenColor(thisWeek[0]!)).toBe(null);
  });
});

describe('insights', () => {
  it('reports progress toward each insight', () => {
    const entries = Array.from({ length: 8 }, (_, index) =>
      entry(local(9, index + 1), 'happy', index < 2 ? ['walk'] : [])
    );
    const progress = insightProgress(entries);
    expect(progress.find(item => item.id === 'moodTrend')).toMatchObject({ open: true, have: 7 });
    expect(progress.find(item => item.id === 'tags')).toMatchObject({ open: false, have: 2 });
  });

  it('finds the brightest weekday and tags', () => {
    const entries = [
      entry(local(10, 9), 'sad', ['work']),
      entry(local(10, 16), 'sad', ['work']),
      entry(local(10, 23), 'tired', ['work']),
      entry(local(10, 14), 'happy', ['walk']),
      entry(local(10, 21), 'excited', ['walk']),
      entry(local(10, 28), 'happy', ['walk']),
    ];
    // 14, 21 and 28 Nov 2026 are Saturdays.
    expect(bestWeekday(entries)).toBe(6);
    expect(tagMoods(entries).map(item => item.tag)).toEqual(['walk', 'work']);
  });
});
