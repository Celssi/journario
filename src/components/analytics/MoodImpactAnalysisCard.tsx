import { toJS } from 'mobx';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { moodEmojis } from '@/lib/moods';
import type { Analytics } from '@/models/analytics';

type Translate = (key: string, options?: Record<string, string | number>) => string;

const MOOD_ORDER: Record<string, number> = {
  excited: 8,
  happy: 7,
  grateful: 6,
  calm: 5,
  neutral: 4,
  tired: 3,
  anxious: 2,
  sad: 1,
  angry: 0,
};

interface Props {
  moodTaskCorrelation: Analytics['moodTaskCorrelation'];
  getMoodLabel: (mood: string) => string;
  t: Translate;
}

export function MoodImpactAnalysisCard({ moodTaskCorrelation, getMoodLabel, t }: Props) {
  const sorted = toJS(moodTaskCorrelation)
    .slice()
    .sort(
      (a, b) => (MOOD_ORDER[b.mood.toLowerCase()] || 0) - (MOOD_ORDER[a.mood.toLowerCase()] || 0)
    );

  return (
    <Card className="hover:shadow-md transition-shadow duration-200 mb-6">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {t('app.analytics.sections.moodImpactAnalysis')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {sorted.map(data => (
            <div key={data.mood} className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{moodEmojis[data.mood.toLowerCase()] || '😐'}</span>
                <span className="font-medium capitalize text-gray-900 dark:text-gray-100">
                  {getMoodLabel(data.mood)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 pl-9">
                <div className="space-y-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t('app.analytics.productivity.tasksCompleted')}
                  </p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {Math.round(data.completionRate)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t('app.analytics.productivity.tasksCreated')}
                  </p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {t('app.analytics.units.perDay', {
                      value: data.averageTasksCreated.toFixed(1),
                    })}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t('app.analytics.cards.avgJournalLength')}
                  </p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {t('app.analytics.units.chars', { count: data.averageJournalLength })}
                  </p>
                </div>
              </div>
              <div className="h-px bg-gray-200 dark:bg-gray-700/50"></div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
