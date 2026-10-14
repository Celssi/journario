import { describe, expect, it } from 'vitest';

import { findOnThisDayMemories } from './onThisDay';

describe('findOnThisDayMemories', () => {
  const today = new Date('2026-10-14T09:00:00');

  it('returns earlier-year entries from the same month and day', () => {
    const memories = findOnThisDayMemories(
      [
        {
          id: 'this-year',
          title: 'Today',
          createdAt: new Date('2026-10-14T08:00:00'),
        },
        {
          id: 'last-year',
          title: 'A year ago',
          createdAt: new Date('2025-10-14T18:00:00'),
        },
        {
          id: 'two-years',
          title: 'Two years ago',
          createdAt: new Date('2024-10-14T12:00:00'),
        },
        {
          id: 'other-day',
          title: 'Different day',
          createdAt: new Date('2025-10-13T12:00:00'),
        },
      ],
      today
    );

    expect(memories.map(memory => memory.id)).toEqual(['two-years', 'last-year']);
    expect(memories[0].yearsAgo).toBe(2);
    expect(memories[1].yearsAgo).toBe(1);
  });

  it('returns an empty list when nothing matches', () => {
    expect(
      findOnThisDayMemories([{ id: 'a', createdAt: new Date('2026-03-01T00:00:00') }], today)
    ).toEqual([]);
  });
});
