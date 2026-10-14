export type Priority = 'low' | 'medium' | 'high';
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
export type ScheduleType = 'fromDueDate' | 'fromCompletion';

export interface TaskRecurrence {
  frequency: RecurrenceFrequency;
  interval: number;
  endDate?: Date | null;
  scheduleType?: ScheduleType | null;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  skipped: boolean;
  dueDate?: Date | null;
  dueTime?: string | null;
  priority?: Priority;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date | null;
  notificationTime?: string;
  recurrence?: TaskRecurrence | null;
}

export interface TaskItem extends Task {
  completedAt?: Date;
}

/** Strip `id` when cloning a task for Firestore `add` (new document id). */
export function omitTaskId<T extends { id: string }>(task: T): Omit<T, 'id'> {
  const { id: _omittedId, ...rest } = task;
  void _omittedId;
  return rest;
}
