'use client';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { CardHeader } from '@/components/ui/Card';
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
  t: (key: string, options?: Record<string, unknown>) => string;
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
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex flex-col gap-3 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {task.priority && (
              <span className={`px-2 py-0.5 text-xs rounded-full w-fit ${priorityColor}`}>
                {priorityLabel}
              </span>
            )}
            {task.recurrence && (
              <span className="text-xs font-medium bg-amber-500/15 dark:bg-amber-400/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full">
                {t(`app.tasks.form.recurrence.${task.recurrence.frequency}`)}
                {task.recurrence.interval > 1 && (
                  <>
                    {` · ${task.recurrence.interval} `}
                    {t(
                      `app.tasks.form.recurrence.${
                        task.recurrence.frequency === 'daily'
                          ? 'dailyUnit'
                          : task.recurrence.frequency === 'weekly'
                            ? 'weeklyUnit'
                            : task.recurrence.frequency === 'monthly'
                              ? 'monthlyUnit'
                              : 'yearlyUnit'
                      }`
                    )}
                  </>
                )}
                {task.recurrence.scheduleType === 'fromCompletion' &&
                  ` · ${t('app.tasks.form.recurrence.fromCompletion')}`}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleComplete}
              className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors duration-200 ${
                isCompleted
                  ? 'bg-blue-600 border-blue-600 dark:bg-blue-500 dark:border-blue-400'
                  : 'border-gray-300 dark:border-gray-600 hover:border-blue-500/50 dark:hover:border-blue-400/50'
              }`}
            >
              {isCompleted && (
                <svg
                  className="w-3 h-3 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </button>
            <Link href={`/app/tasks/${task.id}`} className="hover:underline min-w-0">
              <span
                className={`font-medium text-gray-900 dark:text-gray-100 ${
                  isCompleted || isSkipped ? 'line-through text-gray-400 dark:text-gray-500' : ''
                }`}
              >
                {task.title}
              </span>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          {task.dueDate && (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {formatDueDateTime(
                typeof task.dueDate === 'string' ? new Date(task.dueDate) : task.dueDate,
                task.dueTime
              )}
            </div>
          )}
          <div className="flex items-center gap-1 opacity-100 transition-opacity duration-200">
            <Link href={`/app/tasks/${task.id}/edit`}>
              <Button
                variant="text"
                size="sm"
                className="h-11 w-11 p-0 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
              >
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
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </Button>
            </Link>
            <Button
              variant="text"
              size="sm"
              onClick={onDelete}
              disabled={isDeleting}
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
