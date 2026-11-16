import { format } from 'date-fns';

import { moodValueFor } from './moodScore';

/**
 * Gentle game elements for the journal: a weekly writing rhythm instead of
 * a fragile streak, a year garden coloured by mood, and insights that open
 * up as there is enough data for them. Nothing here rewards word counts or
 * "better" moods.
 */

export type DatedEntry = {
  createdAt: Date;
  mood?: string | null;
  tags?: string[];
};

export const DEFAULT_WEEKLY_GOAL = 3;

/** Reads the weekly goal from local settings, falling back to the default. */
export function weeklyGoalFromSettings(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 7
    ? value
    : DEFAULT_WEEKLY_GOAL;
}

const dayKey = (date: Date) => format(date, 'yyyy-MM-dd');

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Midnight on the first day of the week that contains `date`. */
export function startOfWeek(date: Date, weekStartsOn: number): Date {
  const day = startOfDay(date);
  day.setDate(day.getDate() - ((day.getDay() - weekStartsOn + 7) % 7));
  return day;
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function validDates(entries: DatedEntry[]): Date[] {
  return entries
    .map(entry => entry.createdAt)
    .filter(date => date instanceof Date && !Number.isNaN(date.getTime()));
}

// ----- Weekly rhythm -----

export type RhythmDay = {
  key: string;
  date: Date;
  written: boolean;
  today: boolean;
  future: boolean;
};

export type WeeklyRhythm = {
  days: RhythmDay[];
  written: number;
  goal: number;
  met: boolean;
  /** Weeks in a row that reached the goal, this week included once it does. */
  weeksInRow: number;
};

export function weeklyRhythm(
  entries: DatedEntry[],
  now: Date,
  goal: number,
  weekStartsOn = 1
): WeeklyRhythm {
  const written = new Set(validDates(entries).map(dayKey));
  const todayKey = dayKey(now);
  const start = startOfWeek(now, weekStartsOn);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index);
    const key = dayKey(date);
    return {
      key,
      date,
      written: written.has(key),
      today: key === todayKey,
      future: key > todayKey,
    };
  });
  const count = days.filter(day => day.written).length;

  const weekCount = (weekStart: Date) =>
    Array.from({ length: 7 }, (_, index) => dayKey(addDays(weekStart, index))).filter(key =>
      written.has(key)
    ).length;
  let weeksInRow = count >= goal ? 1 : 0;
  let cursor = addDays(start, -7);
  // Two years back is plenty, and keeps the loop bounded.
  for (let guard = 0; guard < 104 && weekCount(cursor) >= goal; guard++) {
    weeksInRow++;
    cursor = addDays(cursor, -7);
  }

  return { days, written: count, goal, met: count >= goal, weeksInRow };
}

// ----- Year garden -----

export type GardenDay = {
  key: string;
  date: Date;
  /** Mood of the latest entry with a mood that day, if any. */
  mood: string | null;
  written: boolean;
  future: boolean;
};

/**
 * The last `weeks` weeks as columns of seven days, oldest first. Each day
 * with an entry is a flower coloured by that day's mood.
 */
export function gardenWeeks(
  entries: DatedEntry[],
  now: Date,
  weeks = 52,
  weekStartsOn = 1
): GardenDay[][] {
  const byDay = new Map<string, { at: number; mood: string | null }>();
  for (const entry of entries) {
    const date = entry.createdAt;
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) continue;
    const key = dayKey(date);
    const mood = entry.mood ? entry.mood.toLowerCase() : null;
    const current = byDay.get(key);
    // Prefer the latest entry that has a mood; any entry marks the day written.
    if (!current || (mood && (!current.mood || date.getTime() > current.at))) {
      byDay.set(key, { at: date.getTime(), mood: mood ?? current?.mood ?? null });
    }
  }
  const todayKey = dayKey(now);
  const first = addDays(startOfWeek(now, weekStartsOn), -7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, index) => {
      const date = addDays(first, week * 7 + index);
      const key = dayKey(date);
      const day = byDay.get(key);
      return {
        key,
        date,
        mood: day?.mood ?? null,
        written: Boolean(day),
        future: key > todayKey,
      };
    })
  );
}

/** Flower colours by mood. Every mood gets a flower; none is "worse". */
export const GARDEN_COLORS: Record<string, string> = {
  excited: '#d946ef',
  happy: '#facc15',
  grateful: '#fb923c',
  calm: '#2dd4bf',
  peaceful: '#2dd4bf',
  neutral: '#a3b18a',
  tired: '#a78bfa',
  anxious: '#94a3b8',
  sad: '#60a5fa',
  angry: '#f87171',
};

/** Colour for a written day; a day without a mood is a green sprout. */
export function gardenColor(day: GardenDay): string | null {
  if (!day.written) return null;
  return (day.mood && GARDEN_COLORS[day.mood]) || '#84cc16';
}

// ----- Insights -----

export type InsightId = 'moodTrend' | 'weekday' | 'tags';

export const INSIGHT_NEEDS: Record<InsightId, number> = {
  moodTrend: 7,
  weekday: 21,
  tags: 15,
};

export type TagMood = { tag: string; average: number; count: number };

/** Weekday (0 = Sunday) with the best average mood, from days with at least two entries. */
export function bestWeekday(entries: DatedEntry[]): number | null {
  const totals = new Map<number, { sum: number; count: number }>();
  for (const entry of entries) {
    const value = moodValueFor(entry.mood);
    if (value === null || Number.isNaN(entry.createdAt.getTime())) continue;
    const weekday = entry.createdAt.getDay();
    const total = totals.get(weekday) ?? { sum: 0, count: 0 };
    totals.set(weekday, { sum: total.sum + value, count: total.count + 1 });
  }
  let best: { weekday: number; average: number } | null = null;
  for (const [weekday, total] of totals) {
    if (total.count < 2) continue;
    const average = total.sum / total.count;
    if (!best || average > best.average) best = { weekday, average };
  }
  return best?.weekday ?? null;
}

/** Tags used on the brightest days, from tags with at least three mood entries. */
export function tagMoods(entries: DatedEntry[], limit = 3): TagMood[] {
  const totals = new Map<string, { sum: number; count: number }>();
  for (const entry of entries) {
    const value = moodValueFor(entry.mood);
    if (value === null) continue;
    for (const tag of new Set(entry.tags ?? [])) {
      const total = totals.get(tag) ?? { sum: 0, count: 0 };
      totals.set(tag, { sum: total.sum + value, count: total.count + 1 });
    }
  }
  return [...totals]
    .filter(([, total]) => total.count >= 3)
    .map(([tag, total]) => ({ tag, average: total.sum / total.count, count: total.count }))
    .sort((left, right) => right.average - left.average || right.count - left.count)
    .slice(0, limit);
}

export type InsightProgress = { id: InsightId; have: number; need: number; open: boolean };

export function insightProgress(entries: DatedEntry[]): InsightProgress[] {
  const withMood = entries.filter(entry => moodValueFor(entry.mood) !== null);
  const withMoodAndTags = withMood.filter(entry => (entry.tags?.length ?? 0) > 0);
  const have: Record<InsightId, number> = {
    moodTrend: withMood.length,
    weekday: withMood.length,
    tags: withMoodAndTags.length,
  };
  return (Object.keys(INSIGHT_NEEDS) as InsightId[]).map(id => ({
    id,
    have: Math.min(have[id], INSIGHT_NEEDS[id]),
    need: INSIGHT_NEEDS[id],
    open: have[id] >= INSIGHT_NEEDS[id],
  }));
}
