import { describe, expect, it } from 'vitest';

import {
  averageMoodScore,
  calculateMoodScore,
  collectMoodScores,
  collectRecentMoodScores,
  moodEmojiForScore,
  moodValueFor,
  rangeStartDate,
} from './moodScore';

describe('averageMoodScore', () => {
  it('returns null when there are no scores', () => {
    expect(averageMoodScore([])).toBeNull();
  });

  it('averages scores when entries exist', () => {
    expect(averageMoodScore([8, 3])).toBe(5.5);
  });
});

describe('collectRecentMoodScores', () => {
  it('ignores entries older than the window', () => {
    const since = new Date('2026-09-14T00:00:00.000Z');
    const scores = collectRecentMoodScores(
      [
        {
          data: () => ({
            mood: 'excited',
            createdAt: { toDate: () => new Date('2025-03-31T00:00:00.000Z') },
          }),
        },
      ],
      since
    );

    expect(scores).toEqual([]);
    expect(averageMoodScore(scores)).toBeNull();
  });
});

describe('moodScore ranges', () => {
  const now = new Date('2026-10-14T12:00:00');

  it('maps known moods and falls back for unknown values', () => {
    expect(moodValueFor('happy')).toBe(7);
    expect(moodValueFor('Grateful')).toBe(6);
    expect(moodValueFor('unknown')).toBe(4);
    expect(moodValueFor(null)).toBeNull();
  });

  it('uses a rolling window for numbered ranges and no start for all', () => {
    const start = rangeStartDate(7, now);
    // Local midnight seven days back, independent of the machine timezone.
    expect(start?.getFullYear()).toBe(2026);
    expect(start?.getMonth()).toBe(9);
    expect(start?.getDate()).toBe(7);
    expect(start?.getHours()).toBe(0);
    expect(rangeStartDate('all', now)).toBeNull();
  });

  it('scores only entries inside the selected range', () => {
    const entries = [
      { mood: 'happy', createdAt: new Date('2026-10-12T10:00:00') },
      { mood: 'sad', createdAt: new Date('2026-08-01T10:00:00') },
      { mood: 'excited', createdAt: new Date('2025-10-14T10:00:00') },
    ];

    expect(collectMoodScores(entries, 7, now)).toEqual([7]);
    expect(calculateMoodScore(entries, 90, now)).toBe(4);
    expect(calculateMoodScore(entries, 'all', now)).toBe(5.3);
  });

  it('returns null and no angry default when a range is empty', () => {
    expect(calculateMoodScore([], 30, now)).toBeNull();
    expect(moodEmojiForScore(null)).toBe('');
  });
});
