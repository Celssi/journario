import { observer } from 'mobx-react-lite';

import React from 'react';

import { Task } from '@/components/Task';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';
import { Task as TaskType, groupTasks } from '@/utils/tasks';

type TaskGroup = {
  title: string;
  tasks: TaskType[];
};

interface TaskGroupsProps {
  className?: string;
}

export const TaskGroups: React.FC<TaskGroupsProps> = observer(({ className }) => {
  const { t } = useTranslation();

  const groupTasksByDate = (): TaskGroup[] => {
    // Get filtered tasks from the store
    const filteredTasks = TasksStore.getFilteredTasks();

    // Group and return the tasks
    const groups = groupTasks(filteredTasks, t);
    return groups.map(group => ({
      title: group.title,
      tasks: group.items.map(item => {
        const task = filteredTasks.find(t => t.id === item.id);
        if (!task) {
          throw new Error(`Task not found: ${item.id}`);
        }
        return task;
      }),
    }));
  };

  const taskGroups = groupTasksByDate();

  return (
    <div className={`space-y-8 ${className || ''}`}>
      {taskGroups.map(group => (
        <div key={group.title} className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{group.title}</h2>
          <div className="space-y-4 task-content-list">
            {group.tasks.map(task => (
              <Task key={task.id} task={task} onUpdate={() => TasksStore.fetchTasks()} />
            ))}
          </div>
        </div>
      ))}

      {taskGroups.length === 0 && (
        <div className="text-center py-12">
          <h3 className="text-xl font-medium text-gray-500 dark:text-gray-300 mb-2">
            {TasksStore.hasHiddenTasks ? t('app.tasks.allDone') : t('app.tasks.noTasks')}
          </h3>
          <p className="text-gray-400 dark:text-gray-300">
            {TasksStore.hasHiddenTasks
              ? t('app.tasks.completedHiddenHint')
              : t('app.tasks.createTaskHint')}
          </p>
        </div>
      )}
    </div>
  );
});
