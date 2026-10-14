import { describe, expect, it } from 'vitest';

import { averageMoodScore, collectRecentMoodScores } from './moodScore';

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
