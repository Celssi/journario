import { FormEvent, useState } from 'react';

import Link from 'next/link';

import { TagInput } from '@/components/TagInput';
import { TiptapEditor } from '@/components/TiptapEditor';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { Tag } from '@/models/tag';

type Priority = 'low' | 'medium' | 'high';

interface TaskFormProps {
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  tags: string;
  notificationTime?: string;
  error?: string;
  isSubmitting: boolean;
  onSubmit: (e: FormEvent) => Promise<void | null | string>;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onDueDateChange: (value: string) => void;
  onPriorityChange: (value: Priority) => void;
  onTagsChange: (value: string | Tag[]) => void;
  onNotificationTimeChange?: (value: string) => void;
  submitButtonText: string;
  showCancelButton?: boolean;
  recurrence?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
    interval?: number;
    endDate?: string | null;
    scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
  };
  onRecurrenceChange?: (value: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
    interval?: number;
    endDate?: string | null;
    scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
  }) => void;
}

export function TaskForm({
  title,
  description,
  dueDate,
  priority,
  tags,
  notificationTime = '09:00',
  error,
  isSubmitting,
  onSubmit,
  onTitleChange,
  onDescriptionChange,
  onDueDateChange,
  onPriorityChange,
  onTagsChange,
  onNotificationTimeChange,
  submitButtonText,
  showCancelButton = true,
  recurrence = { frequency: 'none' },
  onRecurrenceChange,
}: TaskFormProps) {
  const { t } = useTranslation();
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await onSubmit(e);
    if (result === 'limit-reached') {
      setShowLimitDialog(true);
    }
  };

  const getPriorityClasses = (value: Priority) => {
    const baseClasses =
      'py-2 px-4 rounded-lg text-sm font-medium focus:outline-none transition-colors duration-200';

    if (priority === value) {
      switch (value) {
        case 'low':
          return `${baseClasses} bg-emerald-100/50 text-emerald-700 dark:bg-emerald-200/10 dark:text-emerald-200 ring-2 ring-emerald-300 dark:ring-emerald-300/20`;
        case 'medium':
          return `${baseClasses} bg-amber-100/50 text-amber-700 dark:bg-amber-200/10 dark:text-amber-200 ring-2 ring-amber-300 dark:ring-amber-300/20`;
        case 'high':
          return `${baseClasses} bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200 ring-2 ring-rose-300 dark:ring-rose-300/20`;
      }
    } else {
      switch (value) {
        case 'low':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-emerald-600/70 dark:text-emerald-200/70 hover:bg-emerald-100/50 dark:hover:bg-emerald-200/10`;
        case 'medium':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-amber-600/70 dark:text-amber-200/70 hover:bg-amber-100/50 dark:hover:bg-amber-200/10`;
        case 'high':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/10`;
      }
    }
  };

  return (
    <>
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="task"
      />
      <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
        <CardContent className="p-2 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
            {error && (
              <div className="bg-rose-100/50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-200 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                {t('app.tasks.form.title')} <span className="text-rose-500">*</span>
              </label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={e => onTitleChange(e.target.value)}
                placeholder={t('app.tasks.form.titlePlaceholder')}
                required
                className="bg-white/90 dark:bg-white/5 border-teal-300 dark:border-teal-200/10 focus:border-teal-400 dark:focus:border-teal-300/20 text-teal-800 dark:text-teal-200 placeholder-teal-600 dark:placeholder-teal-300/50"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                {t('app.tasks.form.description')}
              </label>
              <TiptapEditor
                value={description}
                onChange={onDescriptionChange}
                className="bg-white/90 dark:bg-white/5 border border-teal-300 dark:border-teal-200/10 focus-within:border-teal-400 dark:focus-within:border-teal-300/20 text-teal-800 dark:text-teal-200 placeholder-teal-600 dark:placeholder-teal-300/50 rounded-md min-h-[100px]"
              />
            </div>

            <div>
              <label
                htmlFor="recurrence"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                {t('app.tasks.form.recurrenceLabel')}
              </label>
              <div className="flex items-center gap-4">
                <Select
                  id="recurrence"
                  value={recurrence.frequency}
                  onChange={e =>
                    onRecurrenceChange?.({
                      ...recurrence,
                      frequency: e.target.value as
                        | 'daily'
                        | 'weekly'
                        | 'monthly'
                        | 'yearly'
                        | 'none',
                    })
                  }
                  options={[
                    { value: 'none', label: t('app.tasks.form.recurrence.none') },
                    { value: 'daily', label: t('app.tasks.form.recurrence.daily') },
                    { value: 'weekly', label: t('app.tasks.form.recurrence.weekly') },
                    { value: 'monthly', label: t('app.tasks.form.recurrence.monthly') },
                    { value: 'yearly', label: t('app.tasks.form.recurrence.yearly') },
                  ]}
                  className="bg-white/90 dark:bg-white/5 border-teal-300 dark:border-teal-200/10 focus:border-teal-400 dark:focus:border-teal-300/20 text-teal-800 dark:text-teal-200"
                />
                {recurrence.frequency !== 'none' && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-teal-700 dark:text-teal-200">
                      {t('app.tasks.form.recurrence.repeatEvery')}
                    </span>
                    <Input
                      type="number"
                      min="1"
                      value={recurrence.interval || 1}
                      onChange={e =>
                        onRecurrenceChange?.({ ...recurrence, interval: parseInt(e.target.value) })
                      }
                      className="w-20 bg-white/90 dark:bg-white/5 border-teal-300 dark:border-teal-200/10 focus:border-teal-400 dark:focus:border-teal-300/20 text-teal-800 dark:text-teal-200"
                    />
                    <span className="text-sm text-teal-700 dark:text-teal-200">
                      {t(`app.tasks.form.recurrence.${recurrence.frequency}Unit`, {
                        count: recurrence.interval || 1,
                      })}
                    </span>
                  </div>
                )}
              </div>
              {recurrence.frequency !== 'none' && (
                <>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1">
                      {t('app.tasks.form.recurrence.scheduleTypeLabel')}
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="scheduleType"
                          value="fromDueDate"
                          checked={
                            !recurrence.scheduleType || recurrence.scheduleType === 'fromDueDate'
                          }
                          onChange={e =>
                            onRecurrenceChange?.({
                              ...recurrence,
                              scheduleType: e.target.value as 'fromDueDate' | 'fromCompletion',
                            })
                          }
                          className="text-teal-600 focus:ring-teal-500"
                        />
                        <span className="text-sm text-teal-700 dark:text-teal-200">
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
                          className="text-teal-600 focus:ring-teal-500"
                        />
                        <span className="text-sm text-teal-700 dark:text-teal-200">
                          {t('app.tasks.form.recurrence.fromCompletion')}
                        </span>
                      </label>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div>
              <label
                htmlFor="dueDate"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                {recurrence.frequency === 'none'
                  ? t('app.tasks.form.dueDate')
                  : t('app.tasks.form.firstOccurrence')}
              </label>
              <Input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={e => onDueDateChange(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="bg-white/90 dark:bg-white/5 border-teal-300 dark:border-teal-200/10 focus:border-teal-400 dark:focus:border-teal-300/20 text-teal-800 dark:text-teal-200 placeholder-teal-600 dark:placeholder-teal-300/50 [color-scheme:light_dark]"
              />
            </div>

            {recurrence.frequency !== 'none' && (
              <div>
                <label
                  htmlFor="endDate"
                  className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
                >
                  {t('app.tasks.form.endDate')}
                </label>
                <Input
                  id="endDate"
                  type="date"
                  value={recurrence.endDate || ''}
                  onChange={e =>
                    onRecurrenceChange?.({
                      ...recurrence,
                      endDate: e.target.value ? e.target.value : null,
                    })
                  }
                  min={dueDate}
                  className="bg-white/90 dark:bg-white/5 border-teal-300 dark:border-teal-200/10 focus:border-teal-400 dark:focus:border-teal-300/20 text-teal-800 dark:text-teal-200 placeholder-teal-600 dark:placeholder-teal-300/50 [color-scheme:light_dark]"
                />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-teal-700 dark:text-teal-200 mb-1">
                <input
                  type="checkbox"
                  checked={!!notificationTime}
                  onChange={e => onNotificationTimeChange?.(e.target.checked ? '09:00' : '')}
                  className="h-4 w-4 text-teal-600 focus:ring-teal-500"
                />
                {t('app.tasks.form.notificationTime')}
              </div>
              {notificationTime && (
                <div className="mt-2">
                  <Input
                    id="notificationTime"
                    type="time"
                    value={notificationTime}
                    onChange={e => onNotificationTimeChange?.(e.target.value)}
                    className="bg-white/90 dark:bg-white/5 border-teal-300 dark:border-teal-200/10 focus:border-teal-400 dark:focus:border-teal-300/20 text-teal-800 dark:text-teal-200"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1">
                {t('app.tasks.form.priorityLabel')}
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onPriorityChange('low')}
                  className={getPriorityClasses('low')}
                >
                  {t('app.tasks.form.priority.low')}
                </button>
                <button
                  type="button"
                  onClick={() => onPriorityChange('medium')}
                  className={getPriorityClasses('medium')}
                >
                  {t('app.tasks.form.priority.medium')}
                </button>
                <button
                  type="button"
                  onClick={() => onPriorityChange('high')}
                  className={getPriorityClasses('high')}
                >
                  {t('app.tasks.form.priority.high')}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="tags"
                className="block text-sm font-medium text-teal-700 dark:text-teal-200 mb-1"
              >
                {t('app.tasks.form.tags')}
              </label>
              <TagInput
                value={tags}
                onChange={onTagsChange}
                placeholder={t('app.tasks.form.tagsPlaceholder')}
              />
            </div>

            <div className="flex justify-end gap-4 pt-4">
              {showCancelButton && (
                <Link href="/app/tasks">
                  <Button
                    type="button"
                    variant="outline"
                    className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
                  >
                    {t('common.cancel')}
                  </Button>
                </Link>
              )}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
              >
                {isSubmitting ? t('common.saving') : submitButtonText}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
