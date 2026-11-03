'use client';

import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';

import { AppPage } from '@/components/layout/AppPage';
import { CompletedTasksHistory } from '@/components/tasks/CompletedTasksHistory';
import { NewTaskModal } from '@/components/tasks/NewTaskModal';
import { QuickAddTask } from '@/components/tasks/QuickAddTask';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskGroups } from '@/components/tasks/TaskGroups';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { TagStore, TasksStore, UserStore } from '@/stores';
import { hasReachedTaskLimit } from '@/utils/subscriptionLimits';

type TaskView = 'active' | 'history' | 'all';

const TasksPage = observer(() => {
  const { t } = useTranslation();
  const { tasks, loading } = TasksStore;
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [taskView, setTaskView] = useState<TaskView>(() =>
    TasksStore.showCompleted ? 'all' : 'active'
  );

  const handleViewChange = (view: TaskView) => {
    setTaskView(view);
    if (view === 'history') {
      TasksStore.fetchHistoryTasks();
    } else if (TasksStore.showCompleted !== (view === 'all')) {
      TasksStore.setShowCompleted(view === 'all');
    }
  };

  useEffect(() => {
    TasksStore.fetchTasks();
    TagStore.fetchTags();
  }, []);

  const handleCreateNew = () => {
    if (hasReachedTaskLimit(tasks.length, UserStore.currentUser?.isPremium)) {
      setShowLimitDialog(true);
    } else {
      setShowNewModal(true);
    }
  };

  if (loading && !tasks.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="earth" showText={true} />
      </div>
    );
  }

  return (
    <AppPage>
      <NewTaskModal isOpen={showNewModal} onClose={() => setShowNewModal(false)} />
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="task"
      />
      <PageHeader title={t('app.tasks.title')} />

      <div className="space-y-5">
        {taskView !== 'history' && <QuickAddTask onOpenFullForm={handleCreateNew} />}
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
