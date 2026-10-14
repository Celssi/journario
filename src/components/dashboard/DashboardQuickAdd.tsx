'use client';

import { QuickAddEntry } from '@/components/journal/QuickAddEntry';
import { QuickAddTask } from '@/components/tasks/QuickAddTask';
import { Card, CardContent } from '@/components/ui/Card';
import { useTranslation } from '@/hooks/useTranslation';

export function DashboardQuickAdd({ onCreated }: { onCreated?: () => void }) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardContent className="space-y-4">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">
            {t('app.dashboard.quickAdd.addEntry')}
          </p>
          <QuickAddEntry onCreated={onCreated} />
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">
            {t('app.dashboard.quickAdd.addTask')}
          </p>
          <QuickAddTask onCreated={onCreated} />
        </div>
      </CardContent>
    </Card>
  );
}
