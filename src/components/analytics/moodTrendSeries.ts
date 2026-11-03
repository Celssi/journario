import { parseISO } from 'date-fns';

export const MOOD_PERIODS = ['d30', 'd90', 'y1', 'all'] as const;
export type MoodPeriod = (typeof MOOD_PERIODS)[number];

const DAY = 24 * 60 * 60 * 1000;
const PERIOD_DAYS: Record<MoodPeriod, number | null> = { d30: 30, d90: 90, y1: 365, all: null };

/**
 * Mood points on a real time axis limited to the selected period, with ~6 evenly spaced ticks.
 * The domain starts at the period start (or the first entry for "all"), so no empty months appear
 * before the data unless they are inside the chosen period.
 */
export function buildMoodTrendSeries(
  points: Array<{ date: string; mood: string; moodValue: number }>,
  period: MoodPeriod,
  now: Date = new Date()
) {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() + DAY - 1;
  const days = PERIOD_DAYS[period];
  const all = points.map(point => ({ ...point, time: parseISO(point.date).getTime() }));
  const start = days
    ? end - days * DAY + 1
    : all.length
      ? Math.min(...all.map(p => p.time))
      : end - 30 * DAY;
  const data = all.filter(point => point.time >= start && point.time <= end);
  const tickCount = 6;
  const step = (end - start) / (tickCount - 1);
  const ticks = Array.from({ length: tickCount }, (_, index) => Math.round(start + step * index));
  return { data, domain: [start, end] as [number, number], ticks };
}
