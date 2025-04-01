export type Priority = 'low' | 'medium' | 'high';
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
export type ScheduleType = 'fromDueDate' | 'fromCompletion';

export interface TaskRecurrence {
  frequency: RecurrenceFrequency;
  interval: number;
  endDate?: Date;
  scheduleType?: ScheduleType;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  skipped: boolean;
  dueDate?: Date;
  priority?: Priority;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
  notificationTime?: string;
  recurrence?: TaskRecurrence;
}

export interface TaskItem extends Task {
  completedAt?: Date;
}
