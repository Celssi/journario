'use client';

import { collection, getDocs } from 'firebase/firestore';
import { BarChart3, Tags } from 'lucide-react';

import { useCallback, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';

interface Analytics {
  totalJournalEntries: number;
  journalEntriesByMonth: Record<string, number>;
  journalEntriesByMood: Record<string, number>;
  totalTasks: number;
  completedTasks: number;
  tasksByPriority: Record<string, number>;
  taskCompletionRate: number;
  tasksByTag: Record<string, number>;
  journalsByTag: Record<string, number>;
  journalStreak: number;
  averageJournalEntriesPerWeek: number;
}

interface JournalEntry {
  id: string;
  createdAt: Date;
  mood?: string;
  tags?: string[];
  content?: string;
  title?: string;
  [key: string]: string | Date | string[] | undefined;
}

interface TaskItem {
  id: string;
  createdAt: Date;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  title?: string;
  description?: string;
  [key: string]: string | Date | boolean | 'low' | 'medium' | 'high' | string[] | undefined;
}

// Define mood emojis mapping
const moodEmojis: Record<string, string> = {
  happy: '😊',
  excited: '🤩',
  grateful: '🙏',
  calm: '😌',
  neutral: '😐',
  tired: '😴',
  anxious: '😰',
  sad: '😢',
  angry: '😠',
};

export default function AnalyticsPage() {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalJournalEntries: 0,
    journalEntriesByMonth: {},
    journalEntriesByMood: {},
    totalTasks: 0,
    completedTasks: 0,
    tasksByPriority: {},
    taskCompletionRate: 0,
    tasksByTag: {},
    journalsByTag: {},
    journalStreak: 0,
    averageJournalEntriesPerWeek: 0,
  });

  // Calculate journal streak (consecutive days with entries)
  const calculateJournalStreak = useCallback((entries: JournalEntry[]) => {
    if (entries.length === 0) return 0;

    const dates = entries
      .filter(entry => entry.createdAt)
      .map(entry => {
        const date = entry.createdAt;
        return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
      });

    // Get unique dates
    const uniqueDates = [...new Set(dates)].sort((a, b) => b - a); // Descending order

    // Check if there's an entry for today
    const today = new Date();
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

    let streak = 0;
    let currentDate = todayDate;

    if (uniqueDates[0] === todayDate) {
      streak = 1;

      for (let i = 1; i < uniqueDates.length; i++) {
        const expectedPreviousDate = currentDate - 86400000; // 86400000 ms = 1 day
        if (uniqueDates[i] === expectedPreviousDate) {
          streak++;
          currentDate = expectedPreviousDate;
        } else {
          break;
        }
      }
    }

    return streak;
  }, []);

  const calculateAverageEntriesPerWeek = useCallback((entries: JournalEntry[]) => {
    if (entries.length === 0) return 0;

    const firstEntry = entries[entries.length - 1];
    const lastEntry = entries[0];

    const totalWeeks = Math.ceil(
      (lastEntry.createdAt.getTime() - firstEntry.createdAt.getTime()) / (7 * 24 * 60 * 60 * 1000)
    );

    return totalWeeks > 0 ? entries.length / totalWeeks : entries.length;
  }, []);

  const fetchAnalytics = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const journalRef = collection(db, 'users', user.uid, 'journal');
      const taskRef = collection(db, 'users', user.uid, 'tasks');

      const [journalSnapshot, taskSnapshot] = await Promise.all([
        getDocs(journalRef),
        getDocs(taskRef),
      ]);

      const journalEntries: JournalEntry[] = [];
      const tasks: TaskItem[] = [];

      journalSnapshot.forEach(doc => {
        const data = doc.data();
        journalEntries.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          tags: data.tags || [],
        } as JournalEntry);
      });

      taskSnapshot.forEach(doc => {
        const data = doc.data();
        tasks.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
          tags: data.tags || [],
        } as TaskItem);
      });

      // Sort entries by date (newest first)
      journalEntries.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      // Calculate entries by month
      const entriesByMonth: { [key: string]: number } = {};
      journalEntries.forEach(entry => {
        const monthYear = entry.createdAt.toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        });
        entriesByMonth[monthYear] = (entriesByMonth[monthYear] || 0) + 1;
      });

      // Calculate entries by mood
      const entriesByMood: { [key: string]: number } = {};
      journalEntries.forEach(entry => {
        if (entry.mood) {
          entriesByMood[entry.mood] = (entriesByMood[entry.mood] || 0) + 1;
        }
      });

      // Calculate tasks by priority
      const tasksByPriority: { [key: string]: number } = {};
      tasks.forEach(task => {
        if (task.priority) {
          tasksByPriority[task.priority] = (tasksByPriority[task.priority] || 0) + 1;
        }
      });

      // Calculate tasks and journals by tag
      const tasksByTag: { [key: string]: number } = {};
      const journalsByTag: { [key: string]: number } = {};

      tasks.forEach(task => {
        task.tags?.forEach(tag => {
          tasksByTag[tag] = (tasksByTag[tag] || 0) + 1;
        });
      });

      journalEntries.forEach(entry => {
        entry.tags?.forEach(tag => {
          journalsByTag[tag] = (journalsByTag[tag] || 0) + 1;
        });
      });

      const completedTasks = tasks.filter(task => task.completed).length;
      const taskCompletionRate = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

      const streak = calculateJournalStreak(journalEntries);
      const averageEntriesPerWeek = calculateAverageEntriesPerWeek(journalEntries);

      setAnalytics({
        totalJournalEntries: journalEntries.length,
        journalEntriesByMonth: entriesByMonth,
        journalEntriesByMood: entriesByMood,
        totalTasks: tasks.length,
        completedTasks,
        tasksByPriority,
        taskCompletionRate,
        tasksByTag,
        journalsByTag,
        journalStreak: streak,
        averageJournalEntriesPerWeek: averageEntriesPerWeek,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  }, [user, calculateJournalStreak, calculateAverageEntriesPerWeek]);

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user, fetchAnalytics]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pineGreen-dark mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Analyzing your data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 mt-8 sm:mt-12">
      <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 mb-4 px-8 sm:px-4">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
            Analytics
          </h1>
        </div>
        <h2 className="text-xl sm:text-2xl text-center text-gray-600 dark:text-gray-300">
          Track your progress and insights
        </h2>
      </div>

      <div className="container mx-auto px-4 py-4 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Journal Stats */}
          <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent className="pt-4">
              <p className="text-sm font-medium text-rose-700/70 dark:text-rose-200/70 mb-3">
                Total Journal Entries
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-rose-700 dark:text-rose-200">
                  {analytics.totalJournalEntries}
                </p>
                <div className="p-2 bg-rose-200/50 dark:bg-rose-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-rose-700 dark:text-rose-200"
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
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Completed Tasks */}
          <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent className="pt-4">
              <p className="text-sm font-medium text-teal-700/70 dark:text-teal-200/70 mb-3">
                Completed Tasks
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-teal-700 dark:text-teal-200">
                  {analytics.completedTasks}
                </p>
                <div className="p-2 bg-teal-200/50 dark:bg-teal-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-teal-700 dark:text-teal-200"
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
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Completion Rate */}
          <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 shadow-lg shadow-amber-100/50 dark:shadow-amber-900/30 hover:shadow-xl hover:shadow-amber-100/60 dark:hover:shadow-amber-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent className="pt-4">
              <p className="text-sm font-medium text-amber-700/70 dark:text-amber-200/70 mb-3">
                Task Completion Rate
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-200">
                  {analytics.taskCompletionRate.toFixed(1)}%
                </p>
                <div className="p-2 bg-amber-200/50 dark:bg-amber-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-amber-700 dark:text-amber-200"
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
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Average Entries */}
          <Card className="bg-gradient-to-br from-violet-50 to-violet-100/50 dark:from-violet-900/20 dark:to-violet-800/10 shadow-lg shadow-violet-100/50 dark:shadow-violet-900/30 hover:shadow-xl hover:shadow-violet-100/60 dark:hover:shadow-violet-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent className="pt-4">
              <p className="text-sm font-medium text-violet-700/70 dark:text-violet-200/70 mb-3">
                Avg. Entries/Week
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-violet-700 dark:text-violet-200">
                  {analytics.averageJournalEntriesPerWeek.toFixed(1)}
                </p>
                <div className="p-2 bg-violet-200/50 dark:bg-violet-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-violet-700 dark:text-violet-200"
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
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Journal Entries by Month */}
          <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-200/50 dark:bg-rose-200/10 rounded-full">
                  <BarChart3 className="h-5 w-5 text-rose-700 dark:text-rose-200" />
                </div>
                <CardTitle className="text-xl font-bold text-rose-700 dark:text-rose-200">
                  Journal Entries by Month
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(analytics.journalEntriesByMonth)
                  .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
                  .map(([month, count]) => (
                    <div key={month} className="flex items-center justify-between">
                      <span className="text-rose-600/70 dark:text-rose-200/70">{month}</span>
                      <span className="font-medium text-rose-700 dark:text-rose-200">{count}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Journal Entries by Mood */}
          <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-200/50 dark:bg-teal-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-teal-700 dark:text-teal-200"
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
                <CardTitle className="text-xl font-bold text-teal-700 dark:text-teal-200">
                  Journal Entries by Mood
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
                      <span className="text-teal-600/70 dark:text-teal-200/70 capitalize">
                        {mood}
                      </span>
                    </div>
                    <span className="font-medium text-teal-700 dark:text-teal-200">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tasks by Priority */}
          <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 shadow-lg shadow-amber-100/50 dark:shadow-amber-900/30 hover:shadow-xl hover:shadow-amber-100/60 dark:hover:shadow-amber-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-200/50 dark:bg-amber-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-amber-700 dark:text-amber-200"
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
                <CardTitle className="text-xl font-bold text-amber-700 dark:text-amber-200">
                  Tasks by Priority
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(analytics.tasksByPriority).map(([priority, count]) => (
                  <div key={priority} className="flex items-center justify-between">
                    <span className="text-amber-600/70 dark:text-amber-200/70 capitalize">
                      {priority}
                    </span>
                    <span className="font-medium text-amber-700 dark:text-amber-200">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tags Usage */}
          <Card className="bg-gradient-to-br from-violet-50 to-violet-100/50 dark:from-violet-900/20 dark:to-violet-800/10 shadow-lg shadow-violet-100/50 dark:shadow-violet-900/30 hover:shadow-xl hover:shadow-violet-100/60 dark:hover:shadow-violet-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-violet-200/50 dark:bg-violet-200/10 rounded-full">
                  <Tags className="h-5 w-5 text-violet-700 dark:text-violet-200" />
                </div>
                <CardTitle className="text-xl font-bold text-violet-700 dark:text-violet-200">
                  Most Used Tags
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries({ ...analytics.tasksByTag, ...analytics.journalsByTag })
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([tag, count]) => (
                    <div key={tag} className="flex items-center justify-between">
                      <span className="text-violet-600/70 dark:text-violet-200/70">{tag}</span>
                      <span className="font-medium text-violet-700 dark:text-violet-200">
                        {count}
                      </span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
