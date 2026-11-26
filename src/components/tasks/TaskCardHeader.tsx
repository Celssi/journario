'use client';

import type { TFunction } from 'i18next';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { CardHeader } from '@/components/ui/Card';
import { buttonClassName } from '@/components/ui/buttonStyles';
import i18n from '@/i18n/config';
import { formatDateWithWeekday } from '@/utils/formatDate';
import { shouldShowPriorityBadge } from '@/utils/taskUtils';
import { formatDueDateTime } from '@/utils/taskUtils';

interface TaskCardHeaderProps {
  task: {
    id: string;
    title: string;
    completed: boolean;
    skipped: boolean;
    dueDate?: string | Date | null;
    dueTime?: string | null;
    priority?: 'low' | 'medium' | 'high';
    completedAt?: Date | string | null;
    recurrence?: {
      frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
      interval: number;
      scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
    } | null;
  };
  isCompleted: boolean;
  isSkipped: boolean;
  isDeleting: boolean;
  priorityColor: string;
  priorityLabel: string;
  onToggleComplete: () => void;
  onDelete: () => void;
  t: TFunction;
}

function TaskRecurrenceBadge({
  frequency,
  interval,
  scheduleType,
  t,
}: {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
  interval: number;
  scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
  t: TFunction;
}) {
  const unitKey =
    frequency === 'daily'
      ? 'dailyUnit'
      : frequency === 'weekly'
        ? 'weeklyUnit'
        : frequency === 'monthly'
          ? 'monthlyUnit'
          : 'yearlyUnit';

  return (
    <span className="text-xs font-medium bg-amber-500/15 dark:bg-amber-400/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full">
      {t(`app.tasks.form.recurrence.${frequency}`)}
      {interval > 1 && (
        <>
          {` · ${interval} `}
          {t(`app.tasks.form.recurrence.${unitKey}`)}
        </>
      )}
      {scheduleType === 'fromCompletion' && ` · ${t('app.tasks.form.recurrence.fromCompletion')}`}
    </span>
  );
}

function TaskCardDate({
  task,
  isCompleted,
  t,
}: Pick<TaskCardHeaderProps, 'task' | 'isCompleted' | 't'>) {
  if (isCompleted && task.completedAt) {
    return (
      <div className="text-xs text-slate-600 dark:text-slate-400">
        {t('app.tasks.completedAt', {
          date: formatDateWithWeekday(new Date(task.completedAt), i18n.language),
        })}
      </div>
    );
  }
  if (!task.dueDate) return null;
  return (
    <div className="text-xs text-gray-500 dark:text-gray-400">
      {formatDueDateTime(
        typeof task.dueDate === 'string' ? new Date(task.dueDate) : task.dueDate,
        task.dueTime
      )}
    </div>
  );
}

export function TaskCheckbox({
  isCompleted,
  onToggle,
  t,
  disabled,
}: {
  isCompleted: boolean;
  onToggle: () => void;
  t: TaskCardHeaderProps['t'];
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label={isCompleted ? t('app.tasks.markIncomplete') : t('app.tasks.markComplete')}
      className="group/check -m-2.5 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full"
    >
      <span
        aria-hidden
        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition-colors duration-200 ${
          isCompleted
            ? 'bg-blue-600 border-blue-600 dark:bg-blue-500 dark:border-blue-400'
            : 'border-slate-400 group-hover/check:border-blue-500 dark:border-slate-500 dark:group-hover/check:border-blue-400'
        }`}
      >
        <span className="sr-only">
          {isCompleted ? t('app.tasks.markIncomplete') : t('app.tasks.markComplete')}
        </span>
        {isCompleted && (
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </span>
    </button>
  );
}

export function TaskCardHeader({
  task,
  isCompleted,
  isSkipped,
  isDeleting,
  priorityColor,
  priorityLabel,
  onToggleComplete,
  onDelete,
  t,
}: TaskCardHeaderProps) {
  return (
    <CardHeader>
      {/* Mobile: badges, then checkbox + title on a full-width row, then due date and
          actions on their own row. sm+: date and actions sit to the right of the title. */}
      <div className="flex w-full flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 empty:hidden">
            {shouldShowPriorityBadge(task.priority) && (
              <span className={`px-2 py-0.5 text-xs rounded-full w-fit ${priorityColor}`}>
                {priorityLabel}
              </span>
            )}
            {task.recurrence && (
              <TaskRecurrenceBadge
                frequency={task.recurrence.frequency}
                interval={task.recurrence.interval}
                scheduleType={task.recurrence.scheduleType}
                t={t}
              />
            )}
          </div>
          <div className="flex items-center gap-3">
            <TaskCheckbox isCompleted={isCompleted} onToggle={onToggleComplete} t={t} />
            <Link
              href={`/app/tasks/${task.id}`}
              className="min-w-0 flex-1 break-words hover:underline"
            >
              <span
                className={`font-medium ${
                  isCompleted || isSkipped
                    ? 'text-slate-600 line-through decoration-slate-400 dark:text-slate-400'
                    : 'text-gray-900 dark:text-gray-100'
                }`}
              >
                {task.title}
              </span>
            </Link>
          </div>
        </div>

        <div className="flex min-h-11 items-center justify-between gap-3 pl-9 sm:flex-shrink-0 sm:justify-end sm:pl-0">
          <TaskCardDate task={task} isCompleted={isCompleted} t={t} />
          <div className="-mr-2 ml-auto flex items-center gap-1 opacity-100 transition-opacity duration-200 sm:mr-0 sm:ml-0">
            <Link
              href={`/app/tasks/${task.id}/edit`}
              aria-label={t('app.tasks.editAria')}
              title={t('app.tasks.editAria')}
              className={buttonClassName(
                'text',
                'sm',
                'h-11 w-11 p-0 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400'
              )}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </Link>
            <Button
              variant="text"
              size="sm"
              onClick={onDelete}
              disabled={isDeleting}
              aria-label={t('app.tasks.delete')}
              title={t('app.tasks.delete')}
              className="h-11 w-11 p-0 text-gray-400 hover:text-red-500"
            >
              {isDeleting ? (
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-current border-t-transparent"></div>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              )}
            </Button>
          </div>
        </div>
      </div>
    </CardHeader>
  );
}
