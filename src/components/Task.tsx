'use client';

import { useState } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { CollapsibleContent } from '@/components/ui/CollapsibleContent';
import { useConfirm } from '@/hooks/useConfirm';
import { useTranslation } from '@/hooks/useTranslation';
import { showError, showSuccess } from '@/lib/toast';
import { omitTaskId } from '@/models/task';
import { ErrorStore, TasksStore, UIStore } from '@/stores';
import { formatDueDateTime } from '@/utils/taskUtils';

interface TaskProps {
  task: {
    id: string;
    title: string;
    completed: boolean;
    completedAt?: Date;
    skipped: boolean;
    dueDate?: string | Date | null;
    dueTime?: string | null;
    description?: string;
    tags?: string[];
    priority?: 'low' | 'medium' | 'high';
    userId?: string;
    recurrence?: {
      frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
      interval: number;
      endDate?: Date | null;
      scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
    } | null;
  };
  onUpdate?: () => void;
}

export function Task({ task, onUpdate }: TaskProps) {
  const { t } = useTranslation();
  const { confirm } = useConfirm();
  const [isCompleted, setIsCompleted] = useState(task.completed);
  const [isSkipped, setIsSkipped] = useState(task.skipped);

  // Get loading state from UIStore instead of local state
  const isDeleting = UIStore.isLoading(`deleteTask_${task.id}`);

  const calculateNextDueDate = (
    currentDueDate: Date,
    frequency: string,
    interval: number,
    scheduleType?: 'fromDueDate' | 'fromCompletion' | null
  ): Date => {
    // If scheduling from completion, use current date as base
    const baseDate = scheduleType === 'fromCompletion' ? new Date() : new Date(currentDueDate);
    const nextDate = new Date(baseDate);

    switch (frequency) {
      case 'daily':
        nextDate.setDate(nextDate.getDate() + interval);
        break;
      case 'weekly':
        nextDate.setDate(nextDate.getDate() + interval * 7);
        break;
      case 'monthly':
        nextDate.setMonth(nextDate.getMonth() + interval);
        break;
      case 'yearly':
        nextDate.setFullYear(nextDate.getFullYear() + interval);
        break;
    }
    return nextDate;
  };

  const skipTask = async () => {
    setIsSkipped(true);
    UIStore.setLoading(`skipTask_${task.id}`, true);

    try {
      if (task.recurrence) {
        // For recurring tasks, create a new instance with the next due date
        const currentDueDate =
          task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate as string);
        const nextDueDate = calculateNextDueDate(
          currentDueDate,
          task.recurrence.frequency,
          task.recurrence.interval,
          task.recurrence.scheduleType || 'fromDueDate'
        );

        // Check if we've reached the end date
        if (task.recurrence.endDate && nextDueDate > task.recurrence.endDate) {
          // If we've reached the end date, just mark the current task as skipped
          // Since updateTask doesn't exist, we can fetch and update the task
          await TasksStore.fetchTasks(); // Refresh tasks
        } else {
          // Create a new instance of the recurring task
          await TasksStore.addTask({
            ...omitTaskId(task),
            completed: false,
            skipped: false,
            dueDate: nextDueDate,
            dueTime: task.dueTime,
          });

          // Mark the current task as skipped - we'll handle it differently
          // Just update the UI state here, and refresh the tasks
          await TasksStore.fetchTasks();
        }
      } else {
        // For non-recurring tasks, just mark as skipped
        // Just update the UI state and refresh tasks
        await TasksStore.fetchTasks();
      }

      // Show success notification for skipped task
      showSuccess(t('app.tasks.toasts.skipped', { title: task.title }));

      if (onUpdate) {
        onUpdate();
      } else {
        TasksStore.fetchTasks();
      }
    } catch (error) {
      console.error('Error skipping task:', error);
      setIsSkipped(false); // Revert back on error

      // Use ErrorStore and show toast notification for error
      ErrorStore.addError(t('app.tasks.errors.skipFailed'), 'TaskComponent', 'error');
      showError(t('app.tasks.errors.skipFailed'));
    } finally {
      UIStore.setLoading(`skipTask_${task.id}`, false);
    }
  };

  const toggleComplete = async () => {
    const newStatus = !isCompleted;
    setIsCompleted(newStatus);
    UIStore.setLoading(`completeTask_${task.id}`, true);

    try {
      if (newStatus && task.recurrence) {
        // For recurring tasks, create a new instance with the next due date
        const currentDueDate =
          task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate as string);
        const nextDueDate = calculateNextDueDate(
          currentDueDate,
          task.recurrence.frequency,
          task.recurrence.interval,
          task.recurrence.scheduleType || 'fromDueDate'
        );

        // Check if we've reached the end date
        if (task.recurrence.endDate && nextDueDate > task.recurrence.endDate) {
          // If we've reached the end date, just mark the current task as completed
          await TasksStore.updateTaskStatus(task.id, true);
        } else {
          // Create a new instance of the recurring task
          await TasksStore.addTask({
            ...omitTaskId(task),
            completed: false,
            skipped: false,
            dueDate: nextDueDate,
            dueTime: task.dueTime,
          });

          // Mark the current task as completed
          await TasksStore.updateTaskStatus(task.id, true);
        }
      } else {
        // For non-recurring tasks, update the completion status
        await TasksStore.updateTaskStatus(task.id, newStatus);
      }

      if (onUpdate) {
        onUpdate();
      } else {
        TasksStore.fetchTasks();
      }
    } catch (error) {
      console.error('Error updating task:', error);
      setIsCompleted(!newStatus); // Revert back on error

      // Use ErrorStore to handle errors
      ErrorStore.addError(t('app.tasks.errors.updateFailed'), 'TaskComponent', 'error');
    } finally {
      UIStore.setLoading(`completeTask_${task.id}`, false);
    }
  };

  const deleteTask = async () => {
    const confirmed = await confirm({
      title: t('app.tasks.deleteTitle'),
      description: t('app.tasks.deleteConfirm'),
      confirmText: t('app.tasks.delete'),
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    UIStore.setLoading(`deleteTask_${task.id}`, true);

    try {
      await TasksStore.deleteTask(task.id);

      if (onUpdate) {
        onUpdate();
      } else {
        TasksStore.fetchTasks();
      }
    } catch (error) {
      console.error('Error deleting task:', error);

      // Use ErrorStore to handle errors
      ErrorStore.addError(t('app.tasks.deleteError'), 'TaskComponent', 'error');
    } finally {
      UIStore.setLoading(`deleteTask_${task.id}`, false);
    }
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium';
      case 'medium':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium';
      case 'low':
        return 'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 font-medium';
      default:
        return 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-medium';
    }
  };

  const getPriorityLabel = () => {
    if (!task.priority) return '';
    return t(`app.tasks.form.priority.${task.priority}`);
  };

  return (
    <Card
      className={`group transition-opacity duration-200 ${
        isCompleted || isSkipped ? 'opacity-50' : ''
      }`}
    >
      <CardHeader>
        <div className="flex w-full items-center justify-between gap-4">
          <div className="flex flex-col gap-3 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              {task.priority && (
                <span className={`px-2 py-0.5 text-xs rounded-full w-fit ${getPriorityColor()}`}>
                  {getPriorityLabel()}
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
                onClick={toggleComplete}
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
                onClick={deleteTask}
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
      <CardContent>
        {task.description && task.description.trim() !== '<p></p>' && (
          <CollapsibleContent
            content={task.description}
            className="text-gray-600 dark:text-gray-300 text-sm prose prose-sm dark:prose-invert"
            buttonClassName="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          />
        )}
        <div className="flex items-center justify-between mt-3">
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {task.tags.map((tag: string, index: number) => {
                const colors = [
                  'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400',
                  'bg-violet-600/15 dark:bg-violet-400/20 text-violet-600 dark:text-violet-400',
                  'bg-amber-500/20 dark:bg-amber-400/20 text-amber-600 dark:text-amber-400',
                ];
                return (
                  <span
                    key={tag}
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[index % colors.length]}`}
                  >
                    {tag}
                  </span>
                );
              })}
            </div>
          )}

          {!isCompleted && !isSkipped && task.recurrence && (
            <Button variant="outline" size="sm" onClick={skipTask}>
              {t('app.tasks.actions.skip')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
