'use client';

import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';

import { AppPage } from '@/components/layout/AppPage';
import { CompletedTasksHistory } from '@/components/tasks/CompletedTasksHistory';
import { NewTaskModal } from '@/components/tasks/NewTaskModal';
import { QuickAddTask } from '@/components/tasks/QuickAddTask';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskGroups } from '@/components/tasks/TaskGroups';
import { PageSkeleton } from '@/components/ui/AppShellSkeleton';
import { PageHeader } from '@/components/ui/PageHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useTranslation } from '@/hooks/useTranslation';
import { TagStore, TasksStore } from '@/stores';

type TaskView = 'active' | 'history' | 'all';

const TasksPage = observer(() => {
  const { t } = useTranslation();
  const { tasks, loading } = TasksStore;
  const [showNewModal, setShowNewModal] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [taskView, setTaskView] = useState<TaskView>(
    TasksStore.tasksView === 'all' ? 'all' : 'active'
  );

  const handleViewChange = (view: TaskView) => {
    setTaskView(view);
    if (view === 'history') {
      TasksStore.fetchHistoryTasks();
    } else {
      const storeView: 'active' | 'all' = view === 'all' ? 'all' : 'active';
      if (TasksStore.tasksView !== storeView) {
        TasksStore.setTasksView(storeView);
      }
    }
  };

  useEffect(() => {
    TasksStore.fetchTasks();
    TagStore.fetchTags();
  }, []);

  const handleCreateNew = () => setShowNewModal(true);

  if (loading && !tasks.length) {
    return <PageSkeleton variant="list" />;
  }

  return (
    <AppPage>
      <NewTaskModal
        isOpen={showNewModal}
        initialTitle={draftTitle}
        onClose={() => setShowNewModal(false)}
        onCreated={() => setDraftTitle('')}
      />
      <PageHeader title={t('app.tasks.title')} />

      <div className="space-y-5">
        {taskView !== 'history' && (
          <QuickAddTask
            title={draftTitle}
            onTitleChange={setDraftTitle}
            onOpenFullForm={handleCreateNew}
          />
        )}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <SegmentedControl
            value={taskView}
            onChange={handleViewChange}
            ariaLabel={t('app.tasks.tabs.label')}
            options={[
              { value: 'active', label: t('app.tasks.tabs.active') },
              { value: 'history', label: t('app.tasks.tabs.done') },
              { value: 'all', label: t('app.tasks.tabs.all') },
            ]}
          />
          {taskView !== 'history' && <TaskFilters />}
        </div>
        {taskView !== 'history' ? <TaskGroups /> : <CompletedTasksHistory />}
      </div>
    </AppPage>
  );
});

export default TasksPage;
