export type CompletedTaskLike = {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: Date | string | null;
  updatedAt?: Date | string | null;
  createdAt?: Date | string | null;
};

export type CompletedTaskGroup<T extends CompletedTaskLike> = {
  dateKey: string;
  date: Date;
  tasks: T[];
};

function asDate(value?: Date | string | null): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function completedAtDate(task: CompletedTaskLike): Date {
  return (
    asDate(task.completedAt) ?? asDate(task.updatedAt) ?? asDate(task.createdAt) ?? new Date(0)
  );
}

export function groupCompletedTasks<T extends CompletedTaskLike>(
  tasks: T[]
): CompletedTaskGroup<T>[] {
  const completed = tasks
    .filter(task => task.completed)
    .toSorted((a, b) => completedAtDate(b).getTime() - completedAtDate(a).getTime());

  const groups = new Map<string, CompletedTaskGroup<T>>();

  for (const task of completed) {
    const date = completedAtDate(task);
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const existing = groups.get(dateKey);
    if (existing) {
      existing.tasks.push(task);
    } else {
      groups.set(dateKey, {
        dateKey,
        date: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
        tasks: [task],
      });
    }
  }

  return [...groups.values()];
}
