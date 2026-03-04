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
  dueTime: string;
  priority: Priority;
  tags: string;
  error?: string;
  isSubmitting: boolean;
  onSubmit: (e: FormEvent) => Promise<void | null | string>;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onDueDateChange: (value: string) => void;
  onDueTimeChange: (value: string) => void;
  onPriorityChange: (value: Priority) => void;
  onTagsChange: (value: string | Tag[]) => void;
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
  dueTime = '',
  priority,
  tags,
  error,
  isSubmitting,
  onSubmit,
  onTitleChange,
  onDescriptionChange,
  onDueDateChange,
  onDueTimeChange,
  onPriorityChange,
  onTagsChange,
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
          return `${baseClasses} bg-earth-surface dark:bg-earth-surface-dark text-gray-700 dark:text-gray-300 ring-2 ring-earth-primary/30 dark:ring-earth-primary-dark/20`;
        case 'medium':
          return `${baseClasses} bg-earth-accent/30 text-earth-accent-dark dark:bg-earth-accent-dark/30 dark:text-earth-accent ring-2 ring-earth-accent/40 dark:ring-earth-accent-dark/30`;
        case 'high':
          return `${baseClasses} bg-earth-secondary/30 text-earth-secondary-dark dark:bg-earth-secondary-dark/30 dark:text-earth-secondary ring-2 ring-earth-secondary/40 dark:ring-earth-secondary-dark/30`;
      }
    } else {
      switch (value) {
        case 'low':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-gray-600/70 dark:text-gray-300/70 hover:bg-earth-surface/50 dark:hover:bg-earth-surface-dark/50`;
        case 'medium':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-earth-accent-dark/70 dark:text-earth-accent/70 hover:bg-earth-accent/20 dark:hover:bg-earth-accent-dark/20`;
        case 'high':
          return `${baseClasses} bg-white/50 dark:bg-white/5 text-earth-secondary-dark/70 dark:text-earth-secondary/70 hover:bg-earth-secondary/20 dark:hover:bg-earth-secondary-dark/20`;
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
      <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
        <CardContent className="p-2 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
            {error && (
              <div className="bg-earth-secondary/20 dark:bg-earth-secondary-dark/20 text-earth-secondary-dark dark:text-earth-secondary p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
              >
                {t('app.tasks.form.title')} <span className="text-earth-secondary">*</span>
              </label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={e => onTitleChange(e.target.value)}
                placeholder={t('app.tasks.form.titlePlaceholder')}
                required
                className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
              >
                {t('app.tasks.form.description')}
              </label>
              <TiptapEditor
                value={description}
                onChange={onDescriptionChange}
                className="bg-white/90 dark:bg-white/5 border border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 rounded-md min-h-[100px]"
              />
            </div>

            <div>
              <label
                htmlFor="recurrence"
                className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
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
                  className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200"
                />
                {recurrence.frequency !== 'none' && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-earth-primary dark:text-earth-primary-dark">
                      {t('app.tasks.form.recurrence.repeatEvery')}
                    </span>
                    <Input
                      type="number"
                      min="1"
                      value={recurrence.interval || 1}
                      onChange={e =>
                        onRecurrenceChange?.({ ...recurrence, interval: parseInt(e.target.value) })
                      }
                      className="w-20 bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200"
                    />
                    <span className="text-sm text-earth-primary dark:text-earth-primary-dark">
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
                    <label className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1">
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
                          className="text-earth-primary focus:ring-earth-primary dark:focus:ring-earth-primary-dark"
                        />
                        <span className="text-sm text-earth-primary dark:text-earth-primary-dark">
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
                          className="text-earth-primary focus:ring-earth-primary dark:focus:ring-earth-primary-dark"
                        />
                        <span className="text-sm text-earth-primary dark:text-earth-primary-dark">
                          {t('app.tasks.form.recurrence.fromCompletion')}
                        </span>
                      </label>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="dueDate"
                  className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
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
                  fullWidth
                  className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 [color-scheme:light_dark]"
                />
              </div>
              <div>
                <label
                  htmlFor="dueTime"
                  className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
                >
                  {t('app.tasks.form.dueTime')}
                </label>
                <Input
                  id="dueTime"
                  type="time"
                  value={dueTime}
                  onChange={e => onDueTimeChange(e.target.value)}
                  fullWidth
                  className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 [color-scheme:light_dark]"
                />
              </div>
            </div>

            {recurrence.frequency !== 'none' && (
              <div>
                <label
                  htmlFor="endDate"
                  className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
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
                  className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 [color-scheme:light_dark]"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1">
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
                className="block text-sm font-medium text-earth-primary dark:text-earth-primary-dark mb-1"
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
                    className="border-earth-primary/30 hover:border-earth-primary/50 text-earth-primary dark:text-earth-primary-dark"
                  >
                    {t('common.cancel')}
                  </Button>
                </Link>
              )}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-earth-primary/20 hover:bg-earth-primary/30 dark:bg-earth-primary-dark/20 dark:hover:bg-earth-primary-dark/30 text-earth-primary dark:text-earth-primary-dark"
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
