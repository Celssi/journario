'use client';

import { observer } from 'mobx-react-lite';

import { Task } from '@/components/Task';
import { ClientDateText } from '@/components/ui/ClientDateText';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';
import { groupCompletedTasks } from '@/utils/completedTasks';

const GROUP_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
};

export const CompletedTasksHistory = observer(function CompletedTasksHistory() {
  const { t } = useTranslation();
  const groups = groupCompletedTasks(TasksStore.historyTasks);

  if (TasksStore.historyLoading && TasksStore.historyTasks.length === 0) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center">
        <LoadingSpinner size="md" color="earth" />
      </div>
    );
  }

  if (groups.length === 0) {
    return <EmptyState message={t('app.tasks.history.empty')} />;
  }

  return (
    <div className="space-y-8">
      {groups.map(group => (
        <section key={group.dateKey} className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            <ClientDateText date={group.date} options={GROUP_DATE_OPTIONS} />
          </h2>
          <div className="space-y-4">
            {group.tasks.map(task => (
              <Task key={task.id} task={task} onUpdate={() => TasksStore.fetchHistoryTasks()} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
});
