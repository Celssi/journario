import { parseISO } from 'date-fns';
import { toJS } from 'mobx';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { useMemo, useState } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { moodEmojis } from '@/lib/moods';
import type { Analytics } from '@/models/analytics';
import { formatDateWithWeekday, formatShortDayMonth } from '@/utils/formatDate';

import { MOOD_PERIODS, type MoodPeriod, buildMoodTrendSeries } from './moodTrendSeries';

type Translate = (key: string) => string;

interface Props {
  moodTrend: Analytics['moodTrend'];
  language: string;
  tickFillColor: string;
  tickLineColor: string;
  gridColor: string;
  getMoodLabel: (mood: string) => string;
  t: Translate;
}

export function MoodTrendChartCard({
  moodTrend,
  language,
  tickFillColor,
  tickLineColor,
  gridColor,
  getMoodLabel,
  t,
}: Props) {
  const [period, setPeriod] = useState<MoodPeriod>('d90');
  const { data, domain, ticks } = useMemo(
    () => buildMoodTrendSeries(toJS(moodTrend), period),
    [moodTrend, period]
  );

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('app.analytics.sections.moodTrendOverTime')}
          </CardTitle>
          <SegmentedControl
            value={period}
            onChange={setPeriod}
            ariaLabel={t('app.analytics.periods.label')}
            options={MOOD_PERIODS.map(value => ({
              value,
              label: t(`app.analytics.periods.${value}`),
            }))}
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ left: 5, right: 5, top: 5, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-50" stroke={gridColor} />
              <XAxis
                dataKey="time"
                type="number"
                scale="time"
                domain={domain}
                ticks={ticks}
                tick={{ fill: tickFillColor, fontSize: 12 }}
                tickLine={{ stroke: tickLineColor }}
                tickFormatter={value => formatShortDayMonth(new Date(Number(value)), language)}
                height={30}
                tickMargin={8}
              />
              <YAxis
                tick={{
                  fill: tickFillColor,
                  fontSize: 12,
                }}
                tickLine={{ stroke: tickLineColor }}
                domain={[0, 8]}
                ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
                width={80}
                tickMargin={4}
                tickFormatter={value => {
                  const moodKeyByValue: Record<number, keyof typeof moodEmojis> = {
                    8: 'excited',
                    7: 'happy',
                    6: 'grateful',
                    5: 'calm',
                    4: 'neutral',
                    3: 'tired',
                    2: 'anxious',
                    1: 'sad',
                    0: 'angry',
                  };
                  const key = moodKeyByValue[value as number];
                  if (!key) return '';
                  const emoji = moodEmojis[key] || '😐';
                  return `${emoji} ${t(`app.analytics.mood.${key}`)}`;
                }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as { date: string; mood: string };
                    const date = parseISO(data.date);
                    return (
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700">
                        <p className="text-lg mb-1">
                          <span className="mr-2">
                            {moodEmojis[data.mood.toLowerCase()] || '😐'}
                          </span>
                          <span className="font-medium capitalize text-gray-900 dark:text-gray-200">
                            {getMoodLabel(data.mood)}
                          </span>
                        </p>
                        <p className="text-gray-600 dark:text-gray-300">
                          {formatDateWithWeekday(date, language)}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="moodValue"
                stroke="#1a92a5"
                strokeWidth={2}
                dot={{ fill: '#1a92a5', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#1a92a5' }}
                name={t('app.analytics.legend.mood')}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
