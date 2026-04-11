import { toJS } from 'mobx';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { PieLabelRenderProps } from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { moodEmojis } from '@/lib/moods';

import { ANALYTICS_CHART_COLORS, ANALYTICS_MOOD_COLORS } from './constants';

type Translate = (key: string, options?: Record<string, string | number>) => string;

type MoodPieDatum = Record<string, unknown> & {
  name: string;
  value: number;
  emoji: string;
};

function buildMoodPieData(entriesByMood: Record<string, number>): MoodPieDatum[] {
  return Object.entries(entriesByMood).map(([mood, count]) => ({
    name: mood,
    value: count,
    emoji: moodEmojis[mood.toLowerCase()] || '😐',
  }));
}

function moodPieLabel(props: PieLabelRenderProps, getMoodLabel: (m: string) => string): string {
  const extended = props as PieLabelRenderProps & Partial<MoodPieDatum>;
  const name = String(extended.name ?? '');
  const emoji = extended.emoji ?? '😐';
  const pct = extended.percent ?? 0;
  return `${emoji} ${getMoodLabel(name)} (${(pct * 100).toFixed(0)}%)`;
}

interface Props {
  journalEntriesByMood: Record<string, number>;
  getMoodLabel: (mood: string) => string;
  t: Translate;
}

export function MoodDistributionPieCard({ journalEntriesByMood, getMoodLabel, t }: Props) {
  const pieData = buildMoodPieData(journalEntriesByMood);
  const totalEntries = Object.values(journalEntriesByMood).reduce((a, b) => a + b, 0);

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {t('app.analytics.sections.moodDistribution')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={toJS(pieData)}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={props => moodPieLabel(props, getMoodLabel)}
                outerRadius={100}
                innerRadius={60}
                fill="#8884d8"
                dataKey="value"
                paddingAngle={4}
              >
                {Object.entries(journalEntriesByMood).map(([mood]) => (
                  <Cell
                    key={`cell-${mood}`}
                    fill={ANALYTICS_MOOD_COLORS[mood.toLowerCase()] || ANALYTICS_CHART_COLORS[0]}
                    stroke="none"
                    className="hover:opacity-80 transition-opacity duration-200"
                  />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as MoodPieDatum;
                    return (
                      <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700">
                        <p className="text-lg mb-1">
                          <span className="mr-2">{data.emoji}</span>
                          <span className="font-medium capitalize text-gray-900 dark:text-gray-200">
                            {getMoodLabel(data.name)}
                          </span>
                        </p>
                        <p className="text-gray-600 dark:text-gray-300">
                          {t('app.analytics.units.entriesWithPercent', {
                            count: data.value,
                            percent: ((data.value / totalEntries) * 100).toFixed(1),
                          })}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
