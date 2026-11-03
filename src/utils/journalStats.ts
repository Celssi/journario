import { format } from 'date-fns';

const dayKey = (date: Date) => format(date, 'yyyy-MM-dd');

/**
 * Consecutive calendar days (local time) with at least one entry, counted back from today.
 * A streak stays alive until the end of today, so it starts from yesterday when there is no
 * entry yet today. Uses calendar arithmetic, so DST changes never break the streak.
 */
export function calculateJournalStreak(dates: Date[], now = new Date()): number {
  const days = new Set(dates.filter(date => !Number.isNaN(date.getTime())).map(dayKey));
  if (days.size === 0) return 0;

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Average entries per week over the last `days` days (rolling window, local time). */
export function averageEntriesPerWeek(dates: Date[], now = new Date(), days = 30): number {
  const since = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  since.setDate(since.getDate() - days);
  const count = dates.filter(date => date >= since && date <= now).length;
  return Math.round((count / (days / 7)) * 10) / 10;
}
