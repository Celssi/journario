import { describe, expect, it } from 'vitest';

import { buildMoodTrendSeries } from './moodTrendSeries';

const points = [
  { date: '2026-03-27', mood: 'calm', moodValue: 5 },
  { date: '2026-10-20', mood: 'happy', moodValue: 7 },
  { date: '2026-11-01', mood: 'sad', moodValue: 1 },
];
const now = new Date(2026, 10, 3);

describe('buildMoodTrendSeries', () => {
  it('limits data and domain to the selected period', () => {
    const { data, domain, ticks } = buildMoodTrendSeries(points, 'd30', now);
    expect(data.map(p => p.date)).toEqual(['2026-10-20', '2026-11-01']);
    expect(domain[1] - domain[0]).toBeLessThanOrEqual(30 * 24 * 3600 * 1000);
    expect(ticks).toHaveLength(6);
  });

  it('"all" starts at the first entry', () => {
    const { data, domain } = buildMoodTrendSeries(points, 'all', now);
    expect(data).toHaveLength(3);
    expect(domain[0]).toBe(new Date(2026, 2, 27).getTime());
  });
});
