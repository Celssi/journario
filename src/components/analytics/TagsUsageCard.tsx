import { Tags } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { Analytics } from '@/models/analytics';

type Translate = (key: string) => string;

interface Props {
  analytics: Pick<Analytics, 'tasksByTag' | 'journalsByTag'>;
  t: Translate;
}

export function TagsUsageCard({ analytics, t }: Props) {
  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/10 dark:bg-blue-400/15 rounded-xl">
            <Tags className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('app.analytics.sections.mostUsedTags')}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries({ ...analytics.tasksByTag, ...analytics.journalsByTag })
            .slice()
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([tag, count]) => (
              <div key={tag} className="flex items-center justify-between py-1">
                <span className="text-sm text-gray-900 dark:text-gray-100">{tag}</span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                  {count}
                </span>
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
