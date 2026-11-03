'use client';

import { TaskCardContent } from '@/components/tasks/TaskCardContent';
import { TaskCardHeader } from '@/components/tasks/TaskCardHeader';
import { Card } from '@/components/ui/Card';
import { useConfirm } from '@/hooks/useConfirm';
import { useTranslation } from '@/hooks/useTranslation';
import { showError, showSuccess } from '@/lib/toast';
import { omitTaskId } from '@/models/task';
import { ErrorStore, TasksStore, UIStore } from '@/stores';

interface TaskProps {
  task: {
    id: string;
    title: string;
    completed: boolean;
    completedAt?: Date | null;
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

function calculateNextDueDate(
  currentDueDate: Date,
  frequency: string,
  interval: number,
  scheduleType?: 'fromDueDate' | 'fromCompletion' | null
): Date {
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
}

function getPriorityColor(priority?: 'low' | 'medium' | 'high') {
  switch (priority) {
    case 'high':
      return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium';
    case 'medium':
      return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium';
    case 'low':
      return 'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 font-medium';
    default:
      return 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-medium';
  }
}

export function Task({ task, onUpdate }: TaskProps) {
  const { t } = useTranslation();
  const { confirm } = useConfirm();
  const isCompleted = task.completed;
  const isSkipped = task.skipped ?? false;
  const isDeleting = UIStore.isLoading(`deleteTask_${task.id}`);

  const skipTask = async () => {
    UIStore.setLoading(`skipTask_${task.id}`, true);

    try {
      if (task.recurrence) {
        const currentDueDate =
          task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate as string);
        const nextDueDate = calculateNextDueDate(
          currentDueDate,
          task.recurrence.frequency,
          task.recurrence.interval,
          task.recurrence.scheduleType || 'fromDueDate'
        );

        if (task.recurrence.endDate && nextDueDate > task.recurrence.endDate) {
          await TasksStore.fetchTasks();
        } else {
          await TasksStore.addTask({
            ...omitTaskId(task),
            completed: false,
            skipped: false,
            dueDate: nextDueDate,
            dueTime: task.dueTime,
          });
          await TasksStore.fetchTasks();
        }
      } else {
        await TasksStore.fetchTasks();
      }

      showSuccess(t('app.tasks.toasts.skipped', { title: task.title }));

      if (onUpdate) {
        onUpdate();
      } else {
        TasksStore.fetchTasks();
      }
    } catch (error) {
      console.error('Error skipping task:', error);
      await TasksStore.fetchTasks();
      ErrorStore.addError(t('app.tasks.errors.skipFailed'), 'TaskComponent', 'error');
      showError(t('app.tasks.errors.skipFailed'));
    } finally {
      UIStore.setLoading(`skipTask_${task.id}`, false);
    }
  };

  const toggleComplete = async () => {
    const newStatus = !isCompleted;
    UIStore.setLoading(`completeTask_${task.id}`, true);

    try {
      if (newStatus && task.recurrence) {
        const currentDueDate =
          task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate as string);
        const nextDueDate = calculateNextDueDate(
          currentDueDate,
          task.recurrence.frequency,
          task.recurrence.interval,
          task.recurrence.scheduleType || 'fromDueDate'
        );

        if (task.recurrence.endDate && nextDueDate > task.recurrence.endDate) {
          await TasksStore.updateTaskStatus(task.id, true);
        } else {
          await TasksStore.addTask({
            ...omitTaskId(task),
            completed: false,
            skipped: false,
            dueDate: nextDueDate,
            dueTime: task.dueTime,
          });
          await TasksStore.updateTaskStatus(task.id, true);
        }
      } else {
        await TasksStore.updateTaskStatus(task.id, newStatus);
      }

      if (onUpdate) {
        onUpdate();
      } else {
        TasksStore.fetchTasks();
      }
    } catch (error) {
      console.error('Error updating task:', error);
      await TasksStore.fetchTasks();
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
      ErrorStore.addError(t('app.tasks.deleteError'), 'TaskComponent', 'error');
    } finally {
      UIStore.setLoading(`deleteTask_${task.id}`, false);
    }
  };

  const priorityLabel = task.priority ? t(`app.tasks.form.priority.${task.priority}`) : '';

  return (
    <Card
      className={`group transition-colors duration-200 ${
        isCompleted || isSkipped ? 'bg-slate-50 dark:bg-slate-900/60' : ''
      }`}
    >
      <TaskCardHeader
        task={task}
        isCompleted={isCompleted}
        isSkipped={isSkipped}
        isDeleting={isDeleting}
        priorityColor={getPriorityColor(task.priority)}
        priorityLabel={priorityLabel}
        onToggleComplete={toggleComplete}
        onDelete={deleteTask}
        t={t}
      />
      <TaskCardContent
        description={task.description}
        tags={task.tags}
        isCompleted={isCompleted}
        isSkipped={isSkipped}
        hasRecurrence={Boolean(task.recurrence)}
        onSkip={skipTask}
        skipLabel={t('app.tasks.actions.skip')}
      />
    </Card>
  );
}
