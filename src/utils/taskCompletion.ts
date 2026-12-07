import { type Task, omitTaskId } from '@/models/task';
import { TasksStore } from '@/stores';

type RecurringTask = Omit<Partial<Task>, 'id' | 'dueDate'> & {
  id: string;
  dueDate?: Date | string | null;
};

export function calculateNextDueDate(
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

/** The next occurrence of a recurring task, or null when it has ended or does not repeat. */
export function nextOccurrenceDueDate(task: RecurringTask): Date | null {
  if (!task.recurrence || task.recurrence.frequency === 'none' || !task.dueDate) return null;
  const currentDueDate = task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate);
  const next = calculateNextDueDate(
    currentDueDate,
    task.recurrence.frequency,
    task.recurrence.interval,
    task.recurrence.scheduleType || 'fromDueDate'
  );
  if (task.recurrence.endDate && next > task.recurrence.endDate) return null;
  return next;
}

/**
 * Marks a task done or not done. Completing a recurring task also creates
 * its next occurrence.
 */
export async function setTaskCompleted(task: RecurringTask, completed: boolean): Promise<boolean> {
  if (completed) {
    const nextDueDate = nextOccurrenceDueDate(task);
    if (nextDueDate) {
      await TasksStore.addTask({
        ...(omitTaskId(task) as Partial<Task>),
        completed: false,
        skipped: false,
        dueDate: nextDueDate,
        dueTime: task.dueTime,
      });
    }
  }
  return TasksStore.updateTaskStatus(task.id, completed);
}

/**
 * Skips the current occurrence of a task: the task is marked skipped and, for a
 * recurring task that has not ended, its next occurrence is created. Returns
 * false if either write fails; the original is only marked skipped once the next
 * occurrence exists, so a failure never loses the series.
 */
export async function skipTask(task: RecurringTask): Promise<boolean> {
  const nextDueDate = nextOccurrenceDueDate(task);
  if (nextDueDate) {
    const newTaskId = await TasksStore.addTask({
      ...(omitTaskId(task) as Partial<Task>),
      completed: false,
      skipped: false,
      completedAt: null,
      dueDate: nextDueDate,
      dueTime: task.dueTime,
    });
    if (!newTaskId) return false;
  }
  return TasksStore.updateTaskSkipped(task.id, true);
}
