'use client';

import { observer } from 'mobx-react-lite';

import { useCallback, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { DashboardQuickAdd } from '@/components/dashboard/DashboardQuickAdd';
import { OnThisDayCard } from '@/components/dashboard/OnThisDayCard';
import { NewJournalModal } from '@/components/journal/NewJournalModal';
import { NewTaskModal } from '@/components/tasks/NewTaskModal';
import { Button } from '@/components/ui/Button';
import { ClientDateText } from '@/components/ui/ClientDateText';
import { MiniCard } from '@/components/ui/MiniCard';
import { MoodScoreMiniCard } from '@/components/ui/MoodScoreMiniCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { RecentList } from '@/components/ui/RecentList';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { moodEmojis } from '@/lib/moods';
import {
  AnalyticsStore,
  ErrorStore,
  JournalStore,
  TagStore,
  TasksStore,
  UserStore,
} from '@/stores';
import { hasReachedJournalLimit, hasReachedTaskLimit } from '@/utils/subscriptionLimits';
import { Task, groupTasks } from '@/utils/tasks';

const PRIORITY_ORDER = { high: 3, medium: 2, low: 1, undefined: 0 } as const;

function getDashboardPendingTasks(tasks: Task[]): Task[] {
  const nonSkippedTasks = tasks.filter(task => !task.completed && !task.skipped);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todaysTasks = nonSkippedTasks.filter(task => {
    if (!task.dueDate) return false;
    const taskDate = new Date(task.dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate.getTime() === today.getTime();
  });

  const otherTasks = nonSkippedTasks.filter(task => {
    if (!task.dueDate) return true;
    const taskDate = new Date(task.dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate.getTime() !== today.getTime();
  });

  otherTasks.sort((a, b) => {
    const priorityA = PRIORITY_ORDER[a.priority || 'undefined'];
    const priorityB = PRIORITY_ORDER[b.priority || 'undefined'];
    return priorityB - priorityA;
  });

  return [...todaysTasks, ...otherTasks.slice(0, 5)];
}

export default observer(function DashboardPage() {
  const [user, userLoading] = useAuthState(auth);
  const [showJournalLimitDialog, setShowJournalLimitDialog] = useState(false);
  const [showNewJournalModal, setShowNewJournalModal] = useState(false);
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [showTaskLimitDialog, setShowTaskLimitDialog] = useState(false);
  const { t } = useTranslation();

  const fetchData = useCallback(async () => {
    if (!user) return;

    try {
      await Promise.all([
        AnalyticsStore.fetchAnalytics(),
        JournalStore.fetchEntries(),
        TasksStore.fetchTasks(),
        TagStore.fetchTags(),
      ]);
    } catch (error) {
      const message = error instanceof Error ? error.message : t('app.dashboard.errors.loadFailed');
      ErrorStore.addError(message, 'Dashboard', 'error');
    }
  }, [user, t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const recentEntries = JournalStore.entries.slice(0, 3);
  const pendingTasks = getDashboardPendingTasks(TasksStore.tasks);
  const allTasksDone = pendingTasks.length === 0 && AnalyticsStore.analytics.totalTasks > 0;
  const hasDashboardData =
    JournalStore.entries.length > 0 ||
    TasksStore.tasks.length > 0 ||
    AnalyticsStore.analytics.totalJournalEntries > 0;
  const loading =
    userLoading ||
    ((AnalyticsStore.loading || JournalStore.loading || TasksStore.loading) && !hasDashboardData);

  const handleCreateJournalEntry = () => {
    if (hasReachedJournalLimit(JournalStore.entries.length, UserStore.currentUser?.isPremium)) {
      setShowJournalLimitDialog(true);
    } else {
      setShowNewJournalModal(true);
    }
  };

  const handleCreateTask = () => {
    if (hasReachedTaskLimit(TasksStore.tasks.length, UserStore.currentUser?.isPremium)) {
      setShowTaskLimitDialog(true);
    } else {
      setShowNewTaskModal(true);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 dark:border-blue-400 mx-auto"></div>
          <p className="mt-4 text-blue-600/70 dark:text-blue-400/70">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  const { analytics } = AnalyticsStore;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-7xl">
      <NewJournalModal
        isOpen={showNewJournalModal}
        onClose={() => setShowNewJournalModal(false)}
        onCreated={fetchData}
      />
      <NewTaskModal
        isOpen={showNewTaskModal}
        onClose={() => setShowNewTaskModal(false)}
        onCreated={fetchData}
      />
      <SubscriptionLimitDialog
        isOpen={showJournalLimitDialog}
        onClose={() => setShowJournalLimitDialog(false)}
        limitType="journal"
      />
      <SubscriptionLimitDialog
        isOpen={showTaskLimitDialog}
        onClose={() => setShowTaskLimitDialog(false)}
        limitType="task"
      />
      <PageHeader
        title={
          <>
            {t('app.dashboard.title')}
            {user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}
          </>
        }
        actions={
          <>
            <Button
              variant="primary"
              className="flex w-full items-center gap-2 sm:w-auto"
              onClick={handleCreateJournalEntry}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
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
              {t('app.dashboard.newEntry')}
            </Button>
            <Button
              variant="outlineAccent"
              className="flex w-full items-center gap-2 sm:w-auto"
              onClick={handleCreateTask}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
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
              {t('app.dashboard.newTask')}
            </Button>
          </>
        }
      />

      <DashboardQuickAdd onCreated={fetchData} />

      <OnThisDayCard />

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MiniCard
          title={t('app.dashboard.stats.journalEntries')}
          value={analytics.totalJournalEntries}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          }
        />

        <MoodScoreMiniCard onWriteEntry={handleCreateJournalEntry} />

        <MiniCard
          title={t('app.dashboard.stats.pendingTasks')}
          value={analytics.totalTasks - analytics.completedTasks - analytics.skippedTasks}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
        />

        <MiniCard
          title={t('app.dashboard.stats.streak')}
          value={analytics.journalStreak}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          }
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Journal Entries */}
        <RecentList
          title={t('app.dashboard.recentEntries.title')}
          viewAllText={t('app.dashboard.recentEntries.viewAll')}
          viewAllHref="/app/journal"
          items={recentEntries.map(entry => ({
            id: entry.id,
            title: entry.title || t('app.dashboard.recentEntries.untitled'),
            subtitle: <ClientDateText date={entry.createdAt} />,
            icon: entry.mood ? (
              <span className="text-xl" title={entry.mood}>
                {moodEmojis[entry.mood.toLowerCase()]}
              </span>
            ) : undefined,
            tags: entry.tags,
            href: `/app/journal/${entry.id}`,
          }))}
          emptyText={t('app.dashboard.recentEntries.noEntries')}
          createFirstText={t('app.dashboard.recentEntries.createFirst')}
          createFirstHref="/app/journal"
          onCreateFirst={handleCreateJournalEntry}
          icon={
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
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          }
        />

        {/* Pending Tasks */}
        <RecentList
          title={t('app.dashboard.pendingTasks.title')}
          viewAllText={t('app.dashboard.pendingTasks.viewAll')}
          viewAllHref="/app/tasks"
          items={groupTasks(pendingTasks, t).map(group => ({
            title: group.title,
            items: group.items.map(item => {
              const task = pendingTasks.find(t => t.id === item.id);
              if (!task) return item;

              const getPriorityColor = () => {
                switch (task.priority) {
                  case 'high':
                    return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium';
                  case 'medium':
                    return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium';
                  case 'low':
                    return 'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 font-medium';
                  default:
                    return 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-medium';
                }
              };

              const getPriorityLabel = () => {
                if (!task.priority) return '';
                return t(`app.tasks.form.priority.${task.priority}`);
              };

              return {
                ...item,
                completed: task.completed,
                isTask: true,
                icon: task.priority ? (
                  <span className={`px-2 py-0.5 text-xs rounded-full ${getPriorityColor()}`}>
                    {getPriorityLabel()}
                  </span>
                ) : undefined,
              };
            }),
          }))}
          emptyText={
            allTasksDone
              ? t('app.dashboard.pendingTasks.allDone')
              : t('app.dashboard.pendingTasks.noTasks')
          }
          createFirstText={t('app.dashboard.pendingTasks.createFirst')}
          createFirstHref="/app/tasks"
          showCreateFirst={!allTasksDone}
          onCreateFirst={handleCreateTask}
          icon={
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
                d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2.5 2.5 0 00-2.5-2.5H14"
              />
            </svg>
          }
          onTaskUpdate={fetchData}
        />
      </div>
    </div>
  );
});
