'use client';

import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { BarChart3, Tags } from 'lucide-react';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';

interface Analytics {
  totalJournalEntries: number;
  journalEntriesByMonth: Record<string, number>;
  journalEntriesByMood: Record<string, number>;
  totalTodos: number;
  completedTodos: number;
  todosByPriority: Record<string, number>;
  todoCompletionRate: number;
  todosByTag: Record<string, number>;
  journalsByTag: Record<string, number>;
  journalStreak: number;
  averageJournalEntriesPerWeek: number;
}

interface JournalEntry {
  id: string;
  createdAt: Date;
  mood?: string;
  tags?: string[];
  [key: string]: any;
}

interface TodoItem {
  id: string;
  createdAt: Date;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  [key: string]: any;
}

export default function AnalyticsPage() {
  const [user] = useAuthState(auth);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalJournalEntries: 0,
    journalEntriesByMonth: {},
    journalEntriesByMood: {},
    totalTodos: 0,
    completedTodos: 0,
    todosByPriority: {},
    todoCompletionRate: 0,
    todosByTag: {},
    journalsByTag: {},
    journalStreak: 0,
    averageJournalEntriesPerWeek: 0,
  });

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  const fetchAnalytics = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Get all journal entries
      const journalQuery = query(
        collection(db, 'users', user.uid, 'journal'),
        orderBy('createdAt', 'desc')
      );
      const journalSnapshot = await getDocs(journalQuery);
      const journalEntries = journalSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as JournalEntry[];

      // Get all todos
      const todosQuery = query(collection(db, 'users', user.uid, 'todos'));
      const todosSnapshot = await getDocs(todosQuery);
      const todos = todosSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as TodoItem[];

      // Journal entries by month
      const journalEntriesByMonth: Record<string, number> = {};
      journalEntries.forEach(entry => {
        if (entry.createdAt) {
          const monthYear = entry.createdAt.toLocaleDateString('en-US', {
            month: 'short',
            year: 'numeric',
          });
          journalEntriesByMonth[monthYear] = (journalEntriesByMonth[monthYear] || 0) + 1;
        }
      });

      // Journal entries by mood
      const journalEntriesByMood: Record<string, number> = {};
      journalEntries.forEach(entry => {
        if (entry.mood) {
          journalEntriesByMood[entry.mood] = (journalEntriesByMood[entry.mood] || 0) + 1;
        }
      });

      // Todos by priority
      const todosByPriority: Record<string, number> = {
        low: 0,
        medium: 0,
        high: 0,
      };
      todos.forEach(todo => {
        if (todo.priority) {
          todosByPriority[todo.priority] = (todosByPriority[todo.priority] || 0) + 1;
        }
      });

      // Extract tags
      const todosByTag: Record<string, number> = {};
      todos.forEach(todo => {
        if (todo.tags && Array.isArray(todo.tags)) {
          todo.tags.forEach((tag: string) => {
            todosByTag[tag] = (todosByTag[tag] || 0) + 1;
          });
        }
      });

      const journalsByTag: Record<string, number> = {};
      journalEntries.forEach(entry => {
        if (entry.tags && Array.isArray(entry.tags)) {
          entry.tags.forEach((tag: string) => {
            journalsByTag[tag] = (journalsByTag[tag] || 0) + 1;
          });
        }
      });

      // Calculate streak
      const streak = calculateJournalStreak(journalEntries);

      // Average entries per week
      const averageJournalEntriesPerWeek = calculateAverageEntriesPerWeek(journalEntries);

      // Completed todos
      const completedTodos = todos.filter(todo => todo.completed).length;

      setAnalytics({
        totalJournalEntries: journalEntries.length,
        journalEntriesByMonth,
        journalEntriesByMood,
        totalTodos: todos.length,
        completedTodos,
        todosByPriority,
        todoCompletionRate: todos.length > 0 ? (completedTodos / todos.length) * 100 : 0,
        todosByTag,
        journalsByTag,
        journalStreak: streak,
        averageJournalEntriesPerWeek,
      });

      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
    }
  };

  // Calculate journal streak (consecutive days with entries)
  const calculateJournalStreak = (entries: JournalEntry[]) => {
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
  };

  // Calculate average entries per week
  const calculateAverageEntriesPerWeek = (entries: JournalEntry[]) => {
    if (entries.length <= 1) return entries.length;

    const validEntries = entries.filter(entry => entry.createdAt);
    if (validEntries.length <= 1) return validEntries.length;

    // Sort by date (oldest first)
    const sortedEntries = [...validEntries].sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
    );

    const firstEntryDate = sortedEntries[0].createdAt;
    const lastEntryDate = sortedEntries[sortedEntries.length - 1].createdAt;

    const diffInDays = (lastEntryDate.getTime() - firstEntryDate.getTime()) / (1000 * 60 * 60 * 24);
    const diffInWeeks = diffInDays / 7;

    return diffInWeeks > 0 ? sortedEntries.length / diffInWeeks : sortedEntries.length;
  };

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
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-center justify-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
          <h1 className="text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
            Analytics
          </h1>
        </div>
        <h2 className="text-2xl text-gray-600 dark:text-gray-300">
          Track your progress and insights
        </h2>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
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
                  {analytics.completedTodos}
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
                  {analytics.todoCompletionRate.toFixed(1)}%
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
                    <span className="text-teal-600/70 dark:text-teal-200/70 capitalize">
                      {mood}
                    </span>
                    <span className="font-medium text-teal-700 dark:text-teal-200">{count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Todos by Priority */}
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
                {Object.entries(analytics.todosByPriority).map(([priority, count]) => (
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
                {Object.entries({ ...analytics.todosByTag, ...analytics.journalsByTag })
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
