import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { useMemo } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { moodEmojis } from '@/lib/moods';

import { moodChartColor } from './constants';

type Translate = (key: string, options?: Record<string, string | number>) => string;

interface MoodPieDatum {
  [key: string]: unknown;
  name: string;
  value: number;
  emoji: string;
  color: string;
}

function buildMoodPieData(entriesByMood: Record<string, number>): MoodPieDatum[] {
  return Object.entries(entriesByMood)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([mood, count], index) => ({
      name: mood,
      value: count,
      emoji: moodEmojis[mood.toLowerCase()] || '😐',
      color: moodChartColor(mood, index),
    }));
}

interface Props {
  journalEntriesByMood: Record<string, number>;
  getMoodLabel: (mood: string) => string;
  t: Translate;
}

export function MoodDistributionPieCard({ journalEntriesByMood, getMoodLabel, t }: Props) {
  // The analytics page is a MobX observer and re-renders often. A fresh data array on every
  // render restarted Recharts' entry animation from zero, so the donut never became visible.
  // Key the data on its content and render without the entry animation.
  const dataKey = JSON.stringify(journalEntriesByMood);
  const pieData = useMemo(
    () => buildMoodPieData(JSON.parse(dataKey) as Record<string, number>),
    [dataKey]
  );
  const totalEntries = pieData.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {t('app.analytics.sections.moodDistribution')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {totalEntries === 0 ? (
          <p className="py-16 text-center text-sm text-slate-600 dark:text-slate-300">
            {t('app.analytics.units.noMoodData')}
          </p>
        ) : (
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <div className="relative h-[220px] w-full max-w-[240px] shrink-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={160} minHeight={160}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="62%"
                    outerRadius="100%"
                    paddingAngle={pieData.length > 1 ? 3 : 0}
                    cornerRadius={6}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {pieData.map(d => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const data = payload[0].payload as MoodPieDatum;
                      return (
                        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                          <p className="mb-1 font-medium text-slate-900 dark:text-slate-100">
                            <span className="mr-2">{data.emoji}</span>
                            {getMoodLabel(data.name)}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-300">
                            {t('app.analytics.units.entriesWithPercent', {
                              count: data.value,
                              percent: ((data.value / totalEntries) * 100).toFixed(0),
                            })}
                          </p>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {totalEntries}
                </span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t('app.analytics.units.entriesTotal')}
                </span>
              </div>
            </div>

            <ul className="w-full min-w-0 flex-1 space-y-2.5">
              {pieData.map(d => {
                const pct = Math.round((d.value / totalEntries) * 100);
                return (
                  <li key={d.name} className="flex items-center gap-3 text-sm">
                    <span
                      aria-hidden
                      className="h-3 w-3 shrink-0 rounded-full ring-2 ring-white dark:ring-slate-900"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-slate-800 dark:text-slate-100">
                      <span className="mr-1.5">{d.emoji}</span>
                      {getMoodLabel(d.name)}
                    </span>
                    <span className="tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {d.value}
                    </span>
                    <span className="w-10 text-right tabular-nums text-xs text-slate-600 dark:text-slate-300">
                      {pct}%
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
