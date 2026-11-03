import { describe, expect, it } from 'vitest';

import { averageEntriesPerWeek, calculateJournalStreak } from './journalStats';

const local = (day: number, hour = 12) => new Date(2026, 9, day, hour);

describe('calculateJournalStreak', () => {
  it('counts consecutive days ending today', () => {
    const now = local(27, 20);
    expect(calculateJournalStreak([local(27), local(26), local(25), local(23)], now)).toBe(3);
  });

  it('keeps the streak alive from yesterday when there is no entry today yet', () => {
    const now = local(28, 8);
    expect(calculateJournalStreak([local(27), local(26)], now)).toBe(2);
  });

  it('is zero when the last entry is older than yesterday', () => {
    expect(calculateJournalStreak([local(20)], local(28))).toBe(0);
    expect(calculateJournalStreak([], local(28))).toBe(0);
  });

  it('survives the daylight saving time change', () => {
    // Europe/Helsinki switches back on 25 Oct 2026; calendar math must not care.
    const dates = [local(24, 23), local(25, 1), local(26, 0), local(27, 23)];
    expect(calculateJournalStreak(dates, local(27, 23))).toBe(4);
  });
});

describe('averageEntriesPerWeek', () => {
  it('averages over the rolling window only', () => {
    const now = local(28, 12);
    const recent = Array.from({ length: 11 }, (_, i) => local(17 + i));
    const old = [new Date(2025, 0, 1)];
    expect(averageEntriesPerWeek([...recent, ...old], now, 28)).toBe(2.8);
  });

  it('is zero without entries', () => {
    expect(averageEntriesPerWeek([], local(28))).toBe(0);
  });
});
