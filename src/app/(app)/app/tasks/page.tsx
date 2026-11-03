'use client';

import { observer } from 'mobx-react-lite';

import { MouseEvent, useEffect, useState } from 'react';

import { CompletedTasksHistory } from '@/components/tasks/CompletedTasksHistory';
import { NewTaskModal } from '@/components/tasks/NewTaskModal';
import { QuickAddTask } from '@/components/tasks/QuickAddTask';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskGroups } from '@/components/tasks/TaskGroups';
import { Button } from '@/components/ui/Button';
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

  const handleCreateNewClick = (e: MouseEvent) => {
    e.preventDefault();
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
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-5xl">
      <NewTaskModal isOpen={showNewModal} onClose={() => setShowNewModal(false)} />
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="task"
      />
      <PageHeader
        title={t('app.tasks.title')}
        actions={
          <Button
            variant="primary"
            className="flex w-full items-center gap-2 sm:w-auto"
            onClick={handleCreateNewClick}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            {t('app.tasks.newTask')}
          </Button>
        }
      />

      <div className="space-y-6">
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
        {taskView !== 'history' ? (
          <>
            <TaskFilters />
            <QuickAddTask />
            <TaskGroups />
          </>
        ) : (
          <CompletedTasksHistory />
        )}
      </div>
    </div>
  );
});

export default TasksPage;
