'use client';

import { BarChart3, Tags } from 'lucide-react';
import { toJS } from 'mobx';
import { observer } from 'mobx-react-lite';
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import { useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { MiniCard } from '@/components/ui/MiniCard';
import { MoodScoreMiniCard } from '@/components/ui/MoodScoreMiniCard';
import { useTheme } from '@/context/ThemeContext';
import i18n from '@/i18n/config';
import { auth } from '@/lib/firebase';
import { moodEmojis } from '@/lib/moods';
import { useTranslation } from '@/hooks/useTranslation';
import { AnalyticsStore, ErrorStore } from '@/stores';

const COLORS = ['#8b5cf6', '#06b6d4', '#f59e0b', '#ec4899', '#10b981'];
const MOOD_COLORS: Record<string, string> = {
  happy: '#10b981', // emerald-500
  excited: '#f59e0b', // amber-500
  grateful: '#8b5cf6', // violet-500
  calm: '#06b6d4', // cyan-500
  neutral: '#6b7280', // gray-500
  tired: '#9ca3af', // gray-400
  anxious: '#f97316', // orange-500
  sad: '#3b82f6', // blue-500
  angry: '#ef4444', // red-500
};

export default observer(function AnalyticsPage() {
  const [user] = useAuthState(auth);
  const { theme } = useTheme();
  const { t } = useTranslation();

  // Determine colors based on theme
  const tickFillColor = theme === 'dark' ? '#e5e7eb' : '#111827'; // gray-200 : gray-900
  const tickLineColor = theme === 'dark' ? '#e5e7eb' : '#111827';
  const gridColor = theme === 'dark' ? '#4b5563' : '#9ca3af'; // gray-600 : gray-400

  useEffect(() => {
    if (user) {
      AnalyticsStore.fetchAnalytics();
    }
  }, [user]);

  // Add error to ErrorStore if it exists
  useEffect(() => {
    if (AnalyticsStore.error) {
      ErrorStore.addError(AnalyticsStore.error, 'AnalyticsPage', 'error');
    }
  }, []);

  if (AnalyticsStore.loading) {
    return (
      <div className="min-h-[60vh]">
        <LoadingSpinner size="md" color="earth" />
      </div>
    );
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
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-earth-primary dark:text-earth-primary-dark">
          {t('app.analytics.title')}
        </h1>
      </div>

      <div className="space-y-8 mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Mood Score Card */}
          <MoodScoreMiniCard />

          {/* Journal Stats */}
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

          {/* Total Tasks */}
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

          {/* Active Tasks */}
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

          {/* Completed Tasks */}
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

          {/* Skipped Tasks */}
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

          {/* Completion Rate */}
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

          {/* Task Skip Rate */}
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

          {/* Average Entries */}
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Journal Entries by Month */}
          <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-earth-primary/20 dark:bg-earth-primary-dark/20 rounded-full">
                  <BarChart3 className="h-5 w-5 text-earth-primary dark:text-earth-primary-dark" />
                </div>
                <CardTitle className="text-xl font-bold text-earth-primary dark:text-earth-primary-dark">
                  {t('app.analytics.sections.journalEntriesByMonth')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(analytics.journalEntriesByMonth)
                  .slice()
                  .sort((a, b) => b[0].localeCompare(a[0])) // keys are YYYY-MM
                  .map(([month, count]) => (
                    <div key={month} className="flex items-center justify-between">
                      <span className="text-earth-primary dark:text-earth-primary-dark">
                        {new Date(`${month}-01`).toLocaleDateString(i18n.language, {
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                      <span className="font-medium text-earth-primary dark:text-earth-primary-dark">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Journal Entries by Mood */}
          <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-earth-primary/20 dark:bg-earth-primary-dark/20 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-earth-primary dark:text-earth-primary-dark"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <CardTitle className="text-xl font-bold text-earth-primary dark:text-earth-primary-dark">
                  {t('app.analytics.sections.journalEntriesByMood')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(analytics.journalEntriesByMood).map(([mood, count]) => (
                  <div key={mood} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl" role="img" aria-label={mood}>
                        {moodEmojis[mood.toLowerCase()] || '😐'}
                      </span>
                      <span className="text-earth-primary dark:text-earth-primary-dark capitalize">
                        {getMoodLabel(mood)}
                      </span>
                    </div>
                    <span className="font-medium text-earth-primary dark:text-earth-primary-dark">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tasks by Priority */}
          <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-earth-primary/20 dark:bg-earth-primary-dark/20 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-earth-primary dark:text-earth-primary-dark"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
                    />
                  </svg>
                </div>
                <CardTitle className="text-xl font-bold text-earth-primary dark:text-earth-primary-dark">
                  {t('app.analytics.sections.tasksByPriority')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(analytics.tasksByPriority).map(([priority, count]) => (
                  <div key={priority} className="flex items-center justify-between">
                    <span className="text-earth-primary dark:text-earth-primary-dark capitalize">
                      {getPriorityLabel(priority)}
                    </span>
                    <span className="font-medium text-earth-primary dark:text-earth-primary-dark">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tags Usage */}
          <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-earth-primary/20 dark:bg-earth-primary-dark/20 rounded-full">
                  <Tags className="h-5 w-5 text-earth-primary dark:text-earth-primary-dark" />
                </div>
                <CardTitle className="text-xl font-bold text-earth-primary dark:text-earth-primary-dark">
                  {t('app.analytics.sections.mostUsedTags')}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries({ ...analytics.tasksByTag, ...analytics.journalsByTag })
                  .slice()
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([tag, count]) => (
                    <div key={tag} className="flex items-center justify-between">
                      <span className="text-earth-primary dark:text-earth-primary-dark">{tag}</span>
                      <span className="font-medium text-earth-primary dark:text-earth-primary-dark">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mental Health Analysis Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-earth-primary dark:text-earth-primary-dark">
                {t('app.analytics.sections.moodTrendOverTime')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={toJS(analytics.moodTrend)}
                    margin={{ left: 5, right: 5, top: 5, bottom: 25 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      className="opacity-50"
                      stroke={gridColor}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: tickFillColor, fontSize: 12 }}
                      tickLine={{ stroke: tickLineColor }}
                      tickFormatter={value => {
                        const date = new Date(value);
                        return date.toLocaleDateString(i18n.language, {
                          month: 'short',
                          day: 'numeric',
                        });
                      }}
                      height={30}
                      tickMargin={8}
                    />
                    <YAxis
                      tick={{
                        fill: tickFillColor,
                        fontSize: 12,
                      }}
                      tickLine={{ stroke: tickLineColor }}
                      domain={[0, 8]}
                      ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8]}
                      width={80}
                      tickMargin={4}
                      tickFormatter={value => {
                        const moodKeyByValue: Record<number, keyof typeof moodEmojis> = {
                          8: 'excited',
                          7: 'happy',
                          6: 'grateful',
                          5: 'calm',
                          4: 'neutral',
                          3: 'tired',
                          2: 'anxious',
                          1: 'sad',
                          0: 'angry',
                        };
                        const key = moodKeyByValue[value as number];
                        if (!key) return '';
                        const emoji = moodEmojis[key] || '😐';
                        return `${emoji} ${t(`app.analytics.mood.${key}`)}`;
                      }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const date = new Date(data.date);
                          return (
                            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700">
                              <p className="text-lg mb-1">
                                <span className="mr-2">
                                  {moodEmojis[data.mood.toLowerCase()] || '😐'}
                                </span>
                                <span className="font-medium capitalize text-gray-900 dark:text-gray-200">
                                  {getMoodLabel(data.mood)}
                                </span>
                              </p>
                              <p className="text-gray-600 dark:text-gray-300">
                                {date.toLocaleDateString(i18n.language, {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                })}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="moodValue"
                      stroke="#5a6b4a"
                      strokeWidth={2}
                      dot={{ fill: '#5a6b4a', strokeWidth: 2 }}
                      activeDot={{ r: 6, fill: '#5a6b4a' }}
                      name={t('app.analytics.legend.mood')}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-earth-primary dark:text-earth-primary-dark">
                {t('app.analytics.sections.moodDistribution')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={toJS(
                        Object.entries(analytics.journalEntriesByMood).map(([mood, count]) => ({
                          name: mood,
                          value: count,
                          emoji: moodEmojis[mood.toLowerCase()] || '😐',
                        }))
                      )}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={(props: any) => {
                        const { name, percent, emoji } = props;
                        return `${emoji} ${getMoodLabel(name)} (${((percent ?? 0) * 100).toFixed(0)}%)`;
                      }}
                      outerRadius={100}
                      innerRadius={60}
                      fill="#8884d8"
                      dataKey="value"
                      paddingAngle={4}
                    >
                      {Object.entries(analytics.journalEntriesByMood).map(([mood]) => (
                        <Cell
                          key={`cell-${mood}`}
                          fill={MOOD_COLORS[mood.toLowerCase()] || COLORS[0]}
                          stroke="none"
                          className="hover:opacity-80 transition-opacity duration-200"
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-100 dark:border-gray-700">
                              <p className="text-lg mb-1">
                                <span className="mr-2">{data.emoji}</span>
                                <span className="font-medium capitalize text-gray-900 dark:text-gray-200">
                                  {getMoodLabel(data.name)}
                                </span>
                              </p>
                              <p className="text-gray-600 dark:text-gray-300">
                                {t('app.analytics.units.entriesWithPercent', {
                                  count: data.value,
                                  percent: (
                                    (data.value /
                                      Object.values(analytics.journalEntriesByMood).reduce(
                                        (a, b) => a + b,
                                        0
                                      )) *
                                    100
                                  ).toFixed(1),
                                })}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20 mb-6">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-earth-primary dark:text-earth-primary-dark">
              {t('app.analytics.sections.moodImpactAnalysis')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {toJS(analytics.moodTaskCorrelation)
                .slice()
                .sort((a, b) => {
                  const moodValues: Record<string, number> = {
                    excited: 8,
                    happy: 7,
                    grateful: 6,
                    calm: 5,
                    neutral: 4,
                    tired: 3,
                    anxious: 2,
                    sad: 1,
                    angry: 0,
                  };
                  return (
                    (moodValues[b.mood.toLowerCase()] || 0) -
                    (moodValues[a.mood.toLowerCase()] || 0)
                  );
                })
                .map(data => (
                  <div key={data.mood} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                        {moodEmojis[data.mood.toLowerCase()] || '😐'}
                      </span>
                      <span className="font-medium capitalize text-earth-primary dark:text-earth-primary-dark">
                        {getMoodLabel(data.mood)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 pl-9">
                      <div className="space-y-1">
                        <p className="text-xs text-earth-primary dark:text-earth-primary-dark">
                          {t('app.analytics.productivity.tasksCompleted')}
                        </p>
                        <p className="font-medium text-earth-primary dark:text-earth-primary-dark">
                          {Math.round(data.completionRate)}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-earth-primary dark:text-earth-primary-dark">
                          {t('app.analytics.productivity.tasksCreated')}
                        </p>
                        <p className="font-medium text-earth-primary dark:text-earth-primary-dark">
                          {t('app.analytics.units.perDay', {
                            value: data.averageTasksCreated.toFixed(1),
                          })}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-earth-primary dark:text-earth-primary-dark">
                          {t('app.analytics.cards.avgJournalLength')}
                        </p>
                        <p className="font-medium text-earth-primary dark:text-earth-primary-dark">
                          {t('app.analytics.units.chars', { count: data.averageJournalLength })}
                        </p>
                      </div>
                    </div>
                    <div className="h-[2px] bg-gradient-to-r from-earth-primary/30 to-transparent dark:from-earth-primary-dark/20"></div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
});
