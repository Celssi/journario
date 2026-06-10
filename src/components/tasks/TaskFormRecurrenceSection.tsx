'use client';

import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

type RecurrenceValue = {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
  interval?: number;
  endDate?: string | null;
  scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
};

interface TaskFormRecurrenceSectionProps {
  recurrence: RecurrenceValue;
  onRecurrenceChange?: (value: RecurrenceValue) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}

export function TaskFormRecurrenceSection({
  recurrence,
  onRecurrenceChange,
  t,
}: TaskFormRecurrenceSectionProps) {
  return (
    <div>
      <label
        htmlFor="recurrence"
        className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1"
      >
        {t('app.tasks.form.recurrenceLabel')}
      </label>
      <div className="space-y-4">
        <Select
          id="recurrence"
          value={recurrence.frequency}
          fullWidth
          onChange={e =>
            onRecurrenceChange?.({
              ...recurrence,
              frequency: e.target.value as RecurrenceValue['frequency'],
            })
          }
          options={[
            { value: 'none', label: t('app.tasks.form.recurrence.none') },
            { value: 'daily', label: t('app.tasks.form.recurrence.daily') },
            { value: 'weekly', label: t('app.tasks.form.recurrence.weekly') },
            { value: 'monthly', label: t('app.tasks.form.recurrence.monthly') },
            { value: 'yearly', label: t('app.tasks.form.recurrence.yearly') },
          ]}
          className=""
        />
        {recurrence.frequency !== 'none' && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-900 dark:text-gray-100">
              {t('app.tasks.form.recurrence.repeatEvery')}
            </span>
            <Input
              type="number"
              min="1"
              value={recurrence.interval || 1}
              onChange={e =>
                onRecurrenceChange?.({ ...recurrence, interval: parseInt(e.target.value) })
              }
              className="w-20"
            />
            <span className="text-sm text-gray-900 dark:text-gray-100">
              {t(`app.tasks.form.recurrence.${recurrence.frequency}Unit`, {
                count: recurrence.interval || 1,
              })}
            </span>
          </div>
        )}
      </div>
      {recurrence.frequency !== 'none' && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
            {t('app.tasks.form.recurrence.scheduleTypeLabel')}
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="scheduleType"
                value="fromDueDate"
                checked={!recurrence.scheduleType || recurrence.scheduleType === 'fromDueDate'}
                onChange={e =>
                  onRecurrenceChange?.({
                    ...recurrence,
                    scheduleType: e.target.value as 'fromDueDate' | 'fromCompletion',
                  })
                }
                className="text-blue-600 focus:ring-blue-500 dark:focus:ring-blue-400"
              />
              <span className="text-sm text-gray-900 dark:text-gray-100">
                {t('app.tasks.form.recurrence.fromDueDate')}
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="scheduleType"
                value="fromCompletion"
                checked={recurrence.scheduleType === 'fromCompletion'}
                onChange={e =>
                  onRecurrenceChange?.({
                    ...recurrence,
                    scheduleType: e.target.value as 'fromDueDate' | 'fromCompletion',
                  })
                }
                className="text-blue-600 focus:ring-blue-500 dark:focus:ring-blue-400"
              />
              <span className="text-sm text-gray-900 dark:text-gray-100">
                {t('app.tasks.form.recurrence.fromCompletion')}
              </span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
