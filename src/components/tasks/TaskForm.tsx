import { FormEvent, useState } from 'react';

import Link from 'next/link';

import { TagInput } from '@/components/TagInput';
import { TiptapEditor } from '@/components/TiptapEditor';
import { TaskFormRecurrenceSection } from '@/components/tasks/TaskFormRecurrenceSection';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Input } from '@/components/ui/Input';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTodayDateString } from '@/hooks/useTodayDateString';
import { useTranslation } from '@/hooks/useTranslation';
import i18n from '@/i18n/config';
import { Tag } from '@/models/tag';
import { toDateLocale } from '@/utils/dateLocale';

type Priority = 'low' | 'medium' | 'high';

function getPriorityClasses(currentPriority: Priority, value: Priority) {
  const baseClasses =
    'py-2 px-4 rounded-lg text-sm font-medium focus:outline-none transition-colors duration-200 cursor-pointer';

  if (currentPriority === value) {
    switch (value) {
      case 'low':
        return `${baseClasses} bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 ring-2 ring-blue-500/30 dark:ring-blue-400/30`;
      case 'medium':
        return `${baseClasses} bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 ring-2 ring-amber-300 dark:ring-amber-700/50`;
      case 'high':
        return `${baseClasses} bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 ring-2 ring-red-300 dark:ring-red-700/50`;
    }
  }

  return `${baseClasses} bg-gray-50 dark:bg-white/5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/8`;
}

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
  inModal?: boolean;
  onCancelClick?: () => void;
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
  inModal = false,
  onCancelClick,
  recurrence = { frequency: 'none' },
  onRecurrenceChange,
}: TaskFormProps) {
  const { t } = useTranslation();
  const today = useTodayDateString();
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await onSubmit(e);
    if (result === 'limit-reached') {
      setShowLimitDialog(true);
    }
  };

  return (
    <>
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="task"
      />
      <Card
        variant={inModal ? 'embedded' : 'default'}
        className={inModal ? undefined : 'hover:shadow-md transition-shadow duration-200'}
      >
        <CardContent className={inModal ? 'p-0' : 'p-2 sm:p-6'}>
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
            {error && <FormErrorAlert>{error}</FormErrorAlert>}

            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1"
              >
                {t('app.tasks.form.title')} <span className="text-red-500">*</span>
              </label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={e => onTitleChange(e.target.value)}
                placeholder={t('app.tasks.form.titlePlaceholder')}
                required
                fullWidth
              />
            </div>

            <div>
              <label
                id="task-description-label"
                htmlFor="task-description"
                className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1"
              >
                {t('app.tasks.form.description')}
              </label>
              <TiptapEditor
                id="task-description"
                ariaLabelledBy="task-description-label"
                ariaLabel={t('app.tasks.form.description')}
                value={description}
                onChange={onDescriptionChange}
                className="bg-white dark:bg-white/5 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg min-h-[100px]"
              />
            </div>

            <TaskFormRecurrenceSection
              recurrence={recurrence}
              onRecurrenceChange={onRecurrenceChange}
              t={t}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="dueDate"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1"
                >
                  {recurrence.frequency === 'none'
                    ? t('app.tasks.form.dueDate')
                    : t('app.tasks.form.firstOccurrence')}
                </label>
                <Input
                  id="dueDate"
                  type="date"
                  lang={toDateLocale(i18n.language)}
                  value={dueDate}
                  onChange={e => onDueDateChange(e.target.value)}
                  min={today || undefined}
                  fullWidth
                  className="[color-scheme:light_dark]"
                />
              </div>
              <div>
                <label
                  htmlFor="dueTime"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1"
                >
                  {t('app.tasks.form.dueTime')}
                </label>
                <Input
                  id="dueTime"
                  type="time"
                  lang={toDateLocale(i18n.language)}
                  value={dueTime}
                  onChange={e => onDueTimeChange(e.target.value)}
                  fullWidth
                  className="[color-scheme:light_dark]"
                />
              </div>
            </div>

            {recurrence.frequency !== 'none' && (
              <div>
                <label
                  htmlFor="endDate"
                  className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1"
                >
                  {t('app.tasks.form.endDate')}
                </label>
                <Input
                  id="endDate"
                  type="date"
                  lang={toDateLocale(i18n.language)}
                  value={recurrence.endDate || ''}
                  onChange={e =>
                    onRecurrenceChange?.({
                      ...recurrence,
                      endDate: e.target.value ? e.target.value : null,
                    })
                  }
                  min={dueDate}
                  className="[color-scheme:light_dark]"
                />
              </div>
            )}

            <div>
              <p className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                {t('app.tasks.form.priorityLabel')}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onPriorityChange('low')}
                  className={getPriorityClasses(priority, 'low')}
                >
                  {t('app.tasks.form.priority.low')}
                </button>
                <button
                  type="button"
                  onClick={() => onPriorityChange('medium')}
                  className={getPriorityClasses(priority, 'medium')}
                >
                  {t('app.tasks.form.priority.medium')}
                </button>
                <button
                  type="button"
                  onClick={() => onPriorityChange('high')}
                  className={getPriorityClasses(priority, 'high')}
                >
                  {t('app.tasks.form.priority.high')}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="tags"
                className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1"
              >
                {t('app.tasks.form.tags')}
              </label>
              <TagInput
                value={tags}
                onChange={onTagsChange}
                placeholder={t('app.tasks.form.tagsPlaceholder')}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              {onCancelClick ? (
                <Button type="button" variant="outline" onClick={onCancelClick}>
                  {t('common.cancel')}
                </Button>
              ) : showCancelButton ? (
                <Link href="/app/tasks">
                  <Button type="button" variant="outline">
                    {t('common.cancel')}
                  </Button>
                </Link>
              ) : null}
              <Button type="submit" variant="primary" disabled={isSubmitting}>
                {isSubmitting ? t('common.saving') : submitButtonText}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
