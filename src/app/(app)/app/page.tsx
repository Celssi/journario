'use client';

import { observer } from 'mobx-react-lite';

import { useCallback, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { DashboardQuickAdd } from '@/components/dashboard/DashboardQuickAdd';
import { DashboardTaskList } from '@/components/dashboard/DashboardTaskList';
import { OnThisDayCard } from '@/components/dashboard/OnThisDayCard';
import { RhythmGardenCard } from '@/components/dashboard/RhythmGardenCard';
import { NewJournalModal } from '@/components/journal/NewJournalModal';
import { AppPage } from '@/components/layout/AppPage';
import { NewTaskModal } from '@/components/tasks/NewTaskModal';
import { ClientDateText } from '@/components/ui/ClientDateText';
import { MiniCard } from '@/components/ui/MiniCard';
import { MoodScoreMiniCard } from '@/components/ui/MoodScoreMiniCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { RecentList } from '@/components/ui/RecentList';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { moodEmojis } from '@/lib/moods';
import {
  AnalyticsStore,
  ErrorStore,
  JournalStore,
  SettingsStore,
  TagStore,
  TasksStore,
} from '@/stores';
import { isAutoDateTitle } from '@/utils/entryTitle';
import { weeklyGoalFromSettings, weeklyRhythm } from '@/utils/journalGame';

export default observer(function DashboardPage() {
  const [user, userLoading] = useAuthState(auth);
  const [showNewJournalModal, setShowNewJournalModal] = useState(false);
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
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
  const pendingTasks = TasksStore.getOpenTasks();
  const allTasksDone = pendingTasks.length === 0 && AnalyticsStore.analytics.totalTasks > 0;
  const hasDashboardData =
    JournalStore.entries.length > 0 ||
    TasksStore.tasks.length > 0 ||
    AnalyticsStore.analytics.totalJournalEntries > 0;
  const loading =
    userLoading ||
    ((AnalyticsStore.loading || JournalStore.loading || TasksStore.loading) && !hasDashboardData);

  const handleCreateJournalEntry = () => setShowNewJournalModal(true);

  const handleCreateTask = () => setShowNewTaskModal(true);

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
  const rhythm = weeklyRhythm(
    JournalStore.entries,
    new Date(),
    weeklyGoalFromSettings(SettingsStore.settings.weeklyGoal),
    SettingsStore.settings.weekStartsOn ?? 1
  );

  return (
    <AppPage>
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
      <PageHeader
        title={
          <>
            {t('app.dashboard.title')}
            {user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}
          </>
        }
      />

      <DashboardQuickAdd onCreated={fetchData} />

      <OnThisDayCard />

      {/* Stats Overview */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
        <MiniCard
          title={t('app.dashboard.stats.journalEntries')}
          value={analytics.totalJournalEntries}
          hint={t('app.dashboard.stats.hints.entriesPerWeek', {
            value: analytics.averageJournalEntriesPerWeek.toFixed(1),
          })}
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
          hint={t('app.dashboard.stats.hints.completedCount', { count: analytics.completedTasks })}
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
          title={t('app.dashboard.stats.thisWeek')}
          value={t('app.dashboard.stats.thisWeekValue', {
            written: rhythm.written,
            goal: rhythm.goal,
          })}
          hint={
            analytics.journalStreak > 1
              ? t('app.dashboard.stats.hints.streakNow', { count: analytics.journalStreak })
              : t('app.dashboard.stats.hints.thisWeek')
          }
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
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
        />
      </div>

      <RhythmGardenCard />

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
            subtitle: isAutoDateTitle(entry.title, entry.createdAt) ? undefined : (
              <ClientDateText date={entry.createdAt} />
            ),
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
        <DashboardTaskList
          title={t('app.dashboard.pendingTasks.title')}
          viewAllText={t('app.dashboard.pendingTasks.viewAll')}
          viewAllHref="/app/tasks"
          goToTasksText={t('app.dashboard.pendingTasks.goToTasks')}
          goToTasksHref="/app/tasks"
          tasks={pendingTasks}
          allTasksDone={allTasksDone}
          createFirstText={t('app.dashboard.pendingTasks.createFirst')}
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
        />
      </div>
    </AppPage>
  );
});
