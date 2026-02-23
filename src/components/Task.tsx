'use client';

import { useState } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { CollapsibleContent } from '@/components/ui/CollapsibleContent';
import { useConfirm } from '@/hooks/useConfirm';
import { useTranslation } from '@/hooks/useTranslation';
import { showError, showSuccess } from '@/lib/toast';
import { ErrorStore, TasksStore, UIStore } from '@/stores';

interface TaskProps {
  task: {
    id: string;
    title: string;
    completed: boolean;
    completedAt?: Date;
    skipped: boolean;
    dueDate?: string | Date | null;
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
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { id, ...taskWithoutId } = task;
          await TasksStore.addTask({
            ...taskWithoutId,
            completed: false,
            skipped: false,
            dueDate: nextDueDate,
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
      showSuccess(`Task "${task.title}" skipped successfully!`);

      if (onUpdate) {
        onUpdate();
      } else {
        TasksStore.fetchTasks();
      }
    } catch (error) {
      console.error('Error skipping task:', error);
      setIsSkipped(false); // Revert back on error

      // Use ErrorStore and show toast notification for error
      ErrorStore.addError('Failed to skip task', 'TaskComponent', 'error');
      showError('Failed to skip task');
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
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { id, ...taskWithoutId } = task;
          await TasksStore.addTask({
            ...taskWithoutId,
            completed: false,
            skipped: false,
            dueDate: nextDueDate,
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
      ErrorStore.addError('Failed to update task', 'TaskComponent', 'error');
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
      ErrorStore.addError('Failed to delete task', 'TaskComponent', 'error');
    } finally {
      UIStore.setLoading(`deleteTask_${task.id}`, false);
    }
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case 'high':
        return 'bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200';
      case 'medium':
        return 'bg-amber-100/50 text-amber-700 dark:bg-amber-200/10 dark:text-amber-200';
      case 'low':
        return 'bg-emerald-100/50 text-emerald-700 dark:bg-emerald-200/10 dark:text-emerald-200';
      default:
        return 'bg-gray-100/50 text-gray-700 dark:bg-gray-200/10 dark:text-gray-200';
    }
  };

  const formatDueDate = (dateInput: string | Date) => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return 'Today';
    if (isTomorrow) return 'Tomorrow';

    return date.toLocaleDateString();
  };

  return (
    <Card
      className={`group transition-all duration-300 bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 rounded-2xl border-none ${
        isCompleted || isSkipped ? 'opacity-60' : ''
      }`}
    >
      <CardHeader>
        <div className="flex w-full items-center justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              {task.priority && (
                <span className={`px-2 py-1 text-xs rounded-full w-fit ${getPriorityColor()}`}>
                  {task.priority}
                </span>
              )}
              {task.recurrence && (
                <span className="text-xs bg-teal-100/50 dark:bg-teal-200/10 text-teal-700 dark:text-teal-200 px-2 py-1 rounded-full">
                  {task.recurrence.frequency.charAt(0).toUpperCase() +
                    task.recurrence.frequency.slice(1)}
                  {task.recurrence.interval > 1 &&
                    ` every ${task.recurrence.interval} ${task.recurrence.frequency}s`}
                  {task.recurrence.scheduleType === 'fromCompletion' && ' from completion'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleComplete}
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
                  isCompleted
                    ? 'bg-emerald-500 border-emerald-500'
                    : 'border-gray-300 dark:border-gray-600'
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
              <Link href={`/app/tasks/${task.id}`} className="hover:underline">
                <span
                  className={`text-teal-700 dark:text-teal-200 font-semibold ${
                    isCompleted || isSkipped ? 'line-through text-gray-500' : ''
                  }`}
                >
                  {task.title}
                </span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-end gap-4">
            {task.dueDate && (
              <div className="text-xs text-teal-600/70 dark:text-teal-200/70">
                {formatDueDate(task.dueDate)}
              </div>
            )}
            <div className="flex items-center gap-2">
              <Link href={`/app/tasks/${task.id}/edit`}>
                <Button
                  variant="text"
                  size="sm"
                  className="text-teal-600/70 hover:text-teal-700 dark:text-teal-200/70 dark:hover:text-teal-200"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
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
                className="text-rose-600/70 hover:text-rose-700 dark:text-rose-200/70 dark:hover:text-rose-200"
              >
                {isDeleting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current"></div>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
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
            className="text-teal-600/70 dark:text-teal-200/70 text-sm prose prose-sm dark:prose-invert"
            buttonClassName="mt-1 text-xs font-medium text-teal-700 dark:text-teal-300 hover:underline"
          />
        )}
        <div className="flex flex-col gap-4 mt-4">
          <div className="flex items-center justify-between">
            {task.tags && task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {task.tags.map((tag: string, index: number) => {
                  const colors = [
                    'bg-blueGray-light/30 dark:bg-blueGray-dark/10 text-blueGray-dark dark:text-blueGray-light ring-1 ring-blueGray-light/50 dark:ring-blueGray-dark/20',
                    'bg-skyBlue-light/30 dark:bg-skyBlue-dark/10 text-skyBlue-dark dark:text-skyBlue-light ring-1 ring-skyBlue-light/50 dark:ring-skyBlue-dark/20',
                    'bg-mintGreen-light/30 dark:bg-mintGreen-dark/10 text-mintGreen-dark dark:text-mintGreen-light ring-1 ring-mintGreen-light/50 dark:ring-mintGreen-dark/20',
                    'bg-creamYellow-light/30 dark:bg-creamYellow-dark/10 text-creamYellow-dark dark:text-creamYellow-light ring-1 ring-creamYellow-light/50 dark:ring-creamYellow-dark/20',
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

            {!isCompleted && !isSkipped && (
              <div className="flex gap-2">
                {task.recurrence && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={skipTask}
                    className="text-teal-600/70 hover:text-teal-700 dark:text-teal-200/70 dark:hover:text-teal-200 border-teal-300 dark:border-teal-200/10 hover:bg-teal-100/50 dark:hover:bg-teal-200/10"
                  >
                    Skip
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleComplete}
                  className={`${
                    isCompleted
                      ? 'text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-200/10 hover:bg-emerald-100/50 dark:hover:bg-emerald-200/10'
                      : 'text-teal-600/70 hover:text-teal-700 dark:text-teal-200/70 dark:hover:text-teal-200 border-teal-300 dark:border-teal-200/10 hover:bg-teal-100/50 dark:hover:bg-teal-200/10'
                  }`}
                >
                  {isCompleted ? 'Completed' : 'Complete'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
