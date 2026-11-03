import { MiniCard } from '@/components/ui/MiniCard';
import { MoodScoreMiniCard } from '@/components/ui/MoodScoreMiniCard';
import type { Analytics } from '@/models/analytics';
import type { MoodScoredEntry } from '@/utils/moodScore';

type Translate = (key: string) => string;

interface Props {
  analytics: Analytics;
  moodEntries: MoodScoredEntry[];
  t: Translate;
}

export function AnalyticsOverviewMiniCards({ analytics, moodEntries, t }: Props) {
  // 7 tiles without skipped tasks, 9 with them: pick column/span so every row is full.
  const hasSkipped = analytics.skippedTasks > 0;
  return (
    <div
      className={`grid grid-cols-2 gap-3 sm:gap-6 ${hasSkipped ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}
    >
      <div className={`col-span-2 ${hasSkipped ? 'lg:col-span-1' : 'lg:col-span-2'}`}>
        <MoodScoreMiniCard entries={moodEntries} loading={false} />
      </div>

      <MiniCard
        title={t('app.analytics.overview.totalEntries')}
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

      <MiniCard
        title={t('app.analytics.overview.totalTasks')}
        value={analytics.totalTasks}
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
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        }
      />

      <MiniCard
        title={t('app.analytics.cards.activeTasks')}
        value={analytics.totalTasks - analytics.completedTasks}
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
        title={t('app.analytics.cards.completedTasks')}
        value={analytics.completedTasks}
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
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
      />

      {analytics.skippedTasks > 0 ? (
        <MiniCard
          title={t('app.analytics.cards.skippedTasks')}
          value={analytics.skippedTasks}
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          }
        />
      ) : null}

      <MiniCard
        title={t('app.analytics.overview.completionRate')}
        value={`${analytics.taskCompletionRate.toFixed(1)}%`}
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
              d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        }
      />

      {analytics.skippedTasks > 0 ? (
        <MiniCard
          title={t('app.analytics.cards.taskSkipRate')}
          value={`${analytics.taskSkipRate.toFixed(1)}%`}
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
      ) : null}

      <MiniCard
        title={t('app.analytics.cards.avgEntriesPerWeek')}
        value={analytics.averageJournalEntriesPerWeek.toFixed(1)}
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
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        }
      />
    </div>
  );
}
