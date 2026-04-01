'use client';

import { observer } from 'mobx-react-lite';

import { MouseEvent, useEffect, useState } from 'react';

import { NewTaskModal } from '@/components/tasks/NewTaskModal';
import { QuickAddTask } from '@/components/tasks/QuickAddTask';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskGroups } from '@/components/tasks/TaskGroups';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore, UserStore } from '@/stores';
import { hasReachedTaskLimit } from '@/utils/subscriptionLimits';

const TasksPage = observer(() => {
  const { t } = useTranslation();
  const { tasks, loading } = TasksStore;
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);

  // Fetch tasks when component mounts
  useEffect(() => {
    // Call the method directly on the store
    TasksStore.fetchTasks();
  }, []); // Empty dependency array since we're using the store methods directly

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
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {t('app.tasks.title')}
        </h1>
        <Button
          variant="primary"
          className="flex items-center gap-2"
          onClick={handleCreateNewClick}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t('app.tasks.newTask')}
        </Button>
      </div>

      <div className="space-y-6">
        <TaskFilters />
        <QuickAddTask />
        <TaskGroups />
      </div>
    </div>
  );
});

export default TasksPage;
