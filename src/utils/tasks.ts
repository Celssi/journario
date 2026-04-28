import { isBefore, isToday, isTomorrow, startOfDay } from 'date-fns';

import { Group } from '@/models/group';
import { Task } from '@/models/task';
import { formatDueDateTime } from '@/utils/taskUtils';

export type { Task };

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
        subtitle: t('app.tasks.list.noDueDate'),
        tags: task.tags,
        href: `/app/tasks/${task.id}`,
      });
    } else {
      const dueDate = startOfDay(task.dueDate);
      const dueStr = formatDueDateTime(
        task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate),
        task.dueTime
      );
      if (isBefore(dueDate, today)) {
        groups[0].items.push({
          id: task.id,
          title: task.title,
          subtitle: `${t('app.tasks.list.duePrefix')}: ${dueStr}`,
          tags: task.tags,
          href: `/app/tasks/${task.id}`,
        });
      } else if (isToday(dueDate)) {
        groups[1].items.push({
          id: task.id,
          title: task.title,
          subtitle: `${t('app.tasks.list.duePrefix')}: ${dueStr}`,
          tags: task.tags,
          href: `/app/tasks/${task.id}`,
        });
      } else if (isTomorrow(dueDate)) {
        groups[2].items.push({
          id: task.id,
          title: task.title,
          subtitle: `${t('app.tasks.list.duePrefix')}: ${dueStr}`,
          tags: task.tags,
          href: `/app/tasks/${task.id}`,
        });
      } else {
        groups[3].items.push({
          id: task.id,
          title: task.title,
          subtitle: `${t('app.tasks.list.duePrefix')}: ${dueStr}`,
          tags: task.tags,
          href: `/app/tasks/${task.id}`,
        });
      }
    }
  });

  return groups.filter(group => group.items.length > 0);
}
