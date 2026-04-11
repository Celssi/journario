import { BarChart3 } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

type Translate = (key: string) => string;

interface Props {
  entriesByMonth: Record<string, number>;
  language: string;
  t: Translate;
}

export function JournalEntriesByMonthCard({ entriesByMonth, language, t }: Props) {
  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600/10 dark:bg-blue-400/15 rounded-xl">
            <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {t('app.analytics.sections.journalEntriesByMonth')}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {Object.entries(entriesByMonth)
            .slice()
            .sort((a, b) => b[0].localeCompare(a[0]))
            .map(([month, count]) => (
              <div key={month} className="flex items-center justify-between py-1">
                <span className="text-sm text-gray-900 dark:text-gray-100">
                  {new Date(`${month}-01`).toLocaleDateString(language, {
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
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
