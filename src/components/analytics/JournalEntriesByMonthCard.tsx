import { parseISO } from 'date-fns';
import { BarChart3 } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatMonthYear } from '@/utils/formatDate';

type Translate = (key: string) => string;

interface Props {
  entriesByMonth: Record<string, number>;
  language: string;
  t: Translate;
}

export function JournalEntriesByMonthCard({ entriesByMonth, language, t }: Props) {
  const max = Math.max(0, ...Object.values(entriesByMonth));
  return (
    <Card className="self-start hover:shadow-md transition-shadow duration-200">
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
        <div className="space-y-3">
          {Object.entries(entriesByMonth)
            .slice()
            .sort((a, b) => b[0].localeCompare(a[0]))
            .map(([month, count]) => (
              <div key={month} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-900 dark:text-gray-100">
                    {formatMonthYear(parseISO(`${month}-01`), language)}
                  </span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {count}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-700 dark:from-blue-400 dark:to-blue-600"
                    style={{ width: `${max > 0 ? Math.max(4, (count / max) * 100) : 0}%` }}
                  />
                </div>
              </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
