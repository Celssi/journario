export interface TaskItem {
  id: string;
  createdAt: Date;
  completed: boolean;
  completedAt?: Date;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  title?: string;
  description?: string;
  [key: string]: string | Date | boolean | 'low' | 'medium' | 'high' | string[] | undefined;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  skipped: boolean;
  createdAt: Date;
  dueDate?: Date;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
}
