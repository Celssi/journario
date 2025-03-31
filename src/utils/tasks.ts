import { isBefore, isToday, isTomorrow, startOfDay } from 'date-fns';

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

export interface GroupItem {
  id: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  href: string;
}

export interface Group {
  title: string;
  items: GroupItem[];
}

export function groupTasks(tasks: Task[], t: (key: string) => string): Group[] {
  const today = startOfDay(new Date());
  const groups: Group[] = [
    { title: t('app.tasks.groups.overdue'), items: [] },
    { title: t('app.tasks.groups.today'), items: [] },
    { title: t('app.tasks.groups.tomorrow'), items: [] },
    { title: t('app.tasks.groups.future'), items: [] },
    { title: t('app.tasks.groups.noDueDate'), items: [] },
  ];

  tasks.forEach(task => {
    if (!task.dueDate) {
      groups[4].items.push({
        id: task.id,
        title: task.title,
        subtitle: 'No due date',
        tags: task.tags,
        href: `/app/tasks/${task.id}`,
      });
    } else {
      const dueDate = startOfDay(task.dueDate);
      if (isBefore(dueDate, today)) {
        groups[0].items.push({
          id: task.id,
          title: task.title,
          subtitle: `Due: ${task.dueDate.toLocaleDateString()}`,
          tags: task.tags,
          href: `/app/tasks/${task.id}`,
        });
      } else if (isToday(dueDate)) {
        groups[1].items.push({
          id: task.id,
          title: task.title,
          subtitle: `Due: ${task.dueDate.toLocaleDateString()}`,
          tags: task.tags,
          href: `/app/tasks/${task.id}`,
        });
      } else if (isTomorrow(dueDate)) {
        groups[2].items.push({
          id: task.id,
          title: task.title,
          subtitle: `Due: ${task.dueDate.toLocaleDateString()}`,
          tags: task.tags,
          href: `/app/tasks/${task.id}`,
        });
      } else {
        groups[3].items.push({
          id: task.id,
          title: task.title,
          subtitle: `Due: ${task.dueDate.toLocaleDateString()}`,
          tags: task.tags,
          href: `/app/tasks/${task.id}`,
        });
      }
    }
  });

  return groups.filter(group => group.items.length > 0);
}
