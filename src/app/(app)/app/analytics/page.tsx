'use client';

import { observer } from 'mobx-react-lite';

import { useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { AnalyticsOverviewMiniCards } from '@/components/analytics/AnalyticsOverviewMiniCards';
import { InsightsCard } from '@/components/analytics/InsightsCard';
import { JournalEntriesByMonthCard } from '@/components/analytics/JournalEntriesByMonthCard';
import { JournalEntriesByMoodCard } from '@/components/analytics/JournalEntriesByMoodCard';
import { MoodDistributionPieCard } from '@/components/analytics/MoodDistributionPieCard';
import { MoodImpactAnalysisCard } from '@/components/analytics/MoodImpactAnalysisCard';
import { MoodTrendChartCard } from '@/components/analytics/MoodTrendChartCard';
import { TagsUsageCard } from '@/components/analytics/TagsUsageCard';
import { TasksByPriorityCard } from '@/components/analytics/TasksByPriorityCard';
import { AppPage } from '@/components/layout/AppPage';
import { PageSkeleton } from '@/components/ui/AppShellSkeleton';
import { useTheme } from '@/context/ThemeContext';
import { useTranslation } from '@/hooks/useTranslation';
import i18n from '@/i18n/config';
import { auth } from '@/lib/firebase';
import { AnalyticsStore } from '@/stores';
import { toDateLocale } from '@/utils/dateLocale';

export default observer(function AnalyticsPage() {
  const [user] = useAuthState(auth);
  const { theme } = useTheme();
  const { t } = useTranslation();

  const tickFillColor = theme === 'dark' ? '#e5e7eb' : '#111827';
  const tickLineColor = theme === 'dark' ? '#e5e7eb' : '#111827';
  const gridColor = theme === 'dark' ? '#4b5563' : '#9ca3af';

  useEffect(() => {
    if (user) {
      AnalyticsStore.fetchAnalytics();
    }
  }, [user]);

  if (AnalyticsStore.loading) {
    return <PageSkeleton variant="analytics" />;
  }

  if (AnalyticsStore.error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center p-8">
          <h2 className="text-xl text-gray-700 dark:text-gray-300 mb-4">
            {t('app.analytics.errors.unableToLoad')}
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {t('app.analytics.errors.tryAgainLater')}
          </p>
        </div>
      </div>
    );
  }

  const { analytics } = AnalyticsStore;

  const getMoodLabel = (mood: string) => {
    const key = mood.toLowerCase();
    switch (key) {
      case 'happy':
      case 'excited':
      case 'grateful':
      case 'calm':
      case 'neutral':
      case 'tired':
      case 'anxious':
      case 'sad':
      case 'angry':
        return t(`app.analytics.mood.${key}`);
      default:
        return mood;
    }
  };

  const getPriorityLabel = (priority: string) => {
    const key = priority.toLowerCase();
    switch (key) {
      case 'low':
      case 'medium':
      case 'high':
        return t(`app.tasks.form.priority.${key}`);
      default:
        return priority;
    }
  };

  return (
    <AppPage>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          {t('app.analytics.title')}
        </h1>
      </div>

      <div className="space-y-8 mt-6">
        <AnalyticsOverviewMiniCards
          analytics={analytics}
          moodEntries={AnalyticsStore.moodEntries}
          t={t}
        />

        <InsightsCard />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <JournalEntriesByMonthCard
            entriesByMonth={analytics.journalEntriesByMonth}
            language={toDateLocale(i18n.language)}
            t={t}
          />
          <JournalEntriesByMoodCard
            entriesByMood={analytics.journalEntriesByMood}
            getMoodLabel={getMoodLabel}
            t={t}
          />
          <TasksByPriorityCard
            tasksByPriority={analytics.tasksByPriority}
            getPriorityLabel={getPriorityLabel}
            t={t}
          />
          <TagsUsageCard analytics={analytics} t={t} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MoodTrendChartCard
            moodTrend={analytics.moodTrend}
            language={toDateLocale(i18n.language)}
            tickFillColor={tickFillColor}
            tickLineColor={tickLineColor}
            gridColor={gridColor}
            getMoodLabel={getMoodLabel}
            t={t}
          />
          <MoodDistributionPieCard
            journalEntriesByMood={analytics.journalEntriesByMood}
            getMoodLabel={getMoodLabel}
            t={t}
          />
        </div>

        <MoodImpactAnalysisCard
          moodTaskCorrelation={analytics.moodTaskCorrelation}
          getMoodLabel={getMoodLabel}
          t={t}
        />
      </div>
    </AppPage>
  );
});
