'use client';

import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';

interface JournalEntry {
  id: string;
  title?: string;
  content: string;
  createdAt: Date;
  mood?: string;
  tags?: string[];
}

interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
  dueDate?: Date;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
}

interface DashboardStats {
  totalJournalEntries: number;
  completedTasks: number;
  pendingTasks: number;
  streak: number;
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

export default function DashboardPage() {
  const [user] = useAuthState(auth);
  const [recentEntries, setRecentEntries] = useState<JournalEntry[]>([]);
  const [pendingTasks, setPendingTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalJournalEntries: 0,
    completedTasks: 0,
    pendingTasks: 0,
    streak: 0,
  });
  const { t } = useTranslation();

  useEffect(() => {
    async function fetchData() {
      if (!user) return;

      try {
        // Fetch recent journal entries
        const journalQuery = query(
          collection(db, 'users', user.uid, 'journal'),
          orderBy('createdAt', 'desc'),
          limit(3)
        );
        const journalSnapshot = await getDocs(journalQuery);
        const entries = journalSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
        })) as JournalEntry[];
        setRecentEntries(entries);

        // Fetch pending tasks
        const tasksQuery = query(
          collection(db, 'users', user.uid, 'tasks'),
          where('completed', '==', false),
          orderBy('createdAt', 'desc'),
          limit(5)
        );
        const tasksSnapshot = await getDocs(tasksQuery);
        const tasks = tasksSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          dueDate: doc.data().dueDate?.toDate(),
        })) as Task[];
        setPendingTasks(tasks);

        // Fetch stats
        const statsQuery = query(collection(db, 'users', user.uid, 'journal'));
        const statsSnapshot = await getDocs(statsQuery);
        const allEntries = statsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
        })) as JournalEntry[];

        const tasksStatsQuery = query(collection(db, 'users', user.uid, 'tasks'));
        const tasksStatsSnapshot = await getDocs(tasksStatsQuery);
        const allTasks = tasksStatsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
          dueDate: doc.data().dueDate?.toDate(),
        })) as Task[];

        setStats({
          totalJournalEntries: allEntries.length,
          completedTasks: allTasks.filter(task => task.completed).length,
          pendingTasks: allTasks.filter(task => !task.completed).length,
          streak: calculateStreak(allEntries),
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user]);

  function calculateStreak(entries: JournalEntry[]): number {
    if (entries.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sortedEntries = [...entries].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
    let streak = 0;
    const currentDate = today;

    for (const entry of sortedEntries) {
      const entryDate = new Date(entry.createdAt);
      entryDate.setHours(0, 0, 0, 0);

      if (entryDate.getTime() === currentDate.getTime()) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (entryDate.getTime() === currentDate.getTime() - 86400000) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-400 dark:border-rose-300 mx-auto"></div>
          <p className="mt-4 text-rose-600/70 dark:text-rose-200/70">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between flex-col sm:flex-row gap-8 sm:gap-4 py-4 sm:py-0">
        <h1 className="text-4xl sm:text-3xl font-bold bg-gradient-to-r from-rose-200 to-teal-200 dark:from-rose-300 dark:to-teal-300 bg-clip-text text-transparent">
          {t('app.dashboard.title')}
          {user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}
        </h1>
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-4 w-full sm:w-auto">
          <Link href="/app/journal/new" className="w-full sm:w-auto">
            <Button
              variant="primary"
              className="flex items-center gap-2 bg-rose-100 hover:bg-rose-200 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-700 dark:text-rose-200 w-full"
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
              {t('app.dashboard.newEntry')}
            </Button>
          </Link>
          <Link href="/app/tasks/new" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="flex items-center gap-2 border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200 w-full"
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
              {t('app.dashboard.newTask')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
          <CardContent>
            <p className="text-sm font-medium text-rose-700/70 dark:text-rose-200/70 mb-3">
              {t('app.dashboard.stats.journalEntries')}
            </p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-rose-700 dark:text-rose-200">
                {stats.totalJournalEntries}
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

        <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
          <CardContent>
            <p className="text-sm font-medium text-teal-700/70 dark:text-teal-200/70 mb-3">
              {t('app.dashboard.stats.completedTasks')}
            </p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-teal-700 dark:text-teal-200">
                {stats.completedTasks}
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

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-800/10 shadow-lg shadow-amber-100/50 dark:shadow-amber-900/30 hover:shadow-xl hover:shadow-amber-100/60 dark:hover:shadow-amber-900/40 transition-all duration-300 rounded-2xl border-none">
          <CardContent>
            <p className="text-sm font-medium text-amber-700/70 dark:text-amber-200/70 mb-3">
              {t('app.dashboard.stats.pendingTasks')}
            </p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-amber-700 dark:text-amber-200">
                {stats.pendingTasks}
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
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-900/20 dark:to-purple-800/10 shadow-lg shadow-purple-100/50 dark:shadow-purple-900/30 hover:shadow-xl hover:shadow-purple-100/60 dark:hover:shadow-purple-900/40 transition-all duration-300 rounded-2xl border-none">
          <CardContent>
            <p className="text-sm font-medium text-purple-700/70 dark:text-purple-200/70 mb-3">
              {t('app.dashboard.stats.streak')}
            </p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-purple-700 dark:text-purple-200">
                {stats.streak}
              </p>
              <div className="p-2 bg-purple-200/50 dark:bg-purple-200/10 rounded-full">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6 text-purple-700 dark:text-purple-200"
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
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Journal Entries */}
        <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-200/50 dark:bg-rose-200/10 rounded-full">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-rose-700 dark:text-rose-200"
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
              </div>
              <CardTitle className="text-xl font-bold text-rose-700 dark:text-rose-200">
                {t('app.dashboard.recentEntries.title')}
              </CardTitle>
            </div>
            <Link href="/app/journal">
              <Button
                variant="text"
                size="sm"
                className="text-rose-600/70 hover:text-rose-700 dark:text-rose-200/70 dark:hover:text-rose-200"
              >
                {t('app.dashboard.recentEntries.viewAll')}
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentEntries.length > 0 ? (
              <div className="space-y-4">
                {recentEntries.map(entry => (
                  <Link
                    key={entry.id}
                    href={`/app/journal/${entry.id}`}
                    className="block p-4 rounded-xl bg-white/50 dark:bg-white/5 border border-rose-200/50 dark:border-rose-200/10 hover:border-rose-300 dark:hover:border-rose-300/20 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-rose-700 dark:text-rose-200">
                        {entry.title || t('app.dashboard.recentEntries.untitled')}
                      </h3>
                      {entry.mood && (
                        <span className="text-xl" title={entry.mood}>
                          {moodEmojis[entry.mood.toLowerCase()]}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-sm text-rose-600/70 dark:text-rose-200/70">
                        {new Date(entry.createdAt).toLocaleDateString()}
                      </p>
                      {entry.tags && entry.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {entry.tags.map((tag: string, index: number) => {
                            const colors = [
                              'bg-blueGray-light/10 dark:bg-blueGray-dark/10 text-blueGray-dark dark:text-blueGray-light',
                              'bg-skyBlue-light/10 dark:bg-skyBlue-dark/10 text-skyBlue-dark dark:text-skyBlue-light',
                              'bg-mintGreen-light/10 dark:bg-mintGreen-dark/10 text-mintGreen-dark dark:text-mintGreen-light',
                              'bg-creamYellow-light/10 dark:bg-creamYellow-dark/10 text-creamYellow-dark dark:text-creamYellow-light',
                            ];
                            return (
                              <span
                                key={tag}
                                className={`px-2 py-0.5 rounded-full text-xs ${colors[index % colors.length]}`}
                              >
                                {tag}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-rose-600/70 dark:text-rose-200/70">
                <p>{t('app.dashboard.recentEntries.noEntries')}</p>
                <Link href="/app/journal/new">
                  <Button
                    variant="text"
                    className="mt-2 text-rose-700 dark:text-rose-200 hover:text-rose-800 dark:hover:text-rose-100"
                  >
                    {t('app.dashboard.recentEntries.createFirst')}
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Tasks */}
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
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </div>
              <CardTitle className="text-xl font-bold text-teal-700 dark:text-teal-200">
                {t('app.dashboard.pendingTasks.title')}
              </CardTitle>
            </div>
            <Link href="/app/tasks">
              <Button
                variant="text"
                size="sm"
                className="text-teal-600/70 hover:text-teal-700 dark:text-teal-200/70 dark:hover:text-teal-200"
              >
                {t('app.dashboard.pendingTasks.viewAll')}
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {pendingTasks.length > 0 ? (
              <div className="space-y-4">
                {pendingTasks.map(task => (
                  <Link
                    key={task.id}
                    href={`/app/tasks/${task.id}`}
                    className="block p-4 rounded-xl bg-white/50 dark:bg-white/5 border border-teal-200/50 dark:border-teal-200/10 hover:border-teal-300 dark:hover:border-teal-300/20 transition-colors"
                  >
                    {task.priority && (
                      <div
                        className={`px-2 py-0.5 text-xs rounded-full mb-4 w-fit ${
                          task.priority === 'high'
                            ? 'bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200'
                            : task.priority === 'medium'
                              ? 'bg-amber-100/50 text-amber-700 dark:bg-amber-200/10 dark:text-amber-200'
                              : 'bg-emerald-100/50 text-emerald-700 dark:bg-emerald-200/10 dark:text-emerald-200'
                        }`}
                      >
                        {task.priority}
                      </div>
                    )}

                    <h3 className="font-medium text-teal-700 dark:text-teal-200">{task.title}</h3>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <p className="text-sm text-teal-600/70 dark:text-teal-200/70">
                          {task.dueDate
                            ? new Date(task.dueDate).toLocaleDateString()
                            : t('app.dashboard.pendingTasks.noDueDate')}
                        </p>
                      </div>
                      {task.tags && task.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {task.tags.map((tag: string, index: number) => {
                            const colors = [
                              'bg-blueGray-light/10 dark:bg-blueGray-dark/10 text-blueGray-dark dark:text-blueGray-light',
                              'bg-skyBlue-light/10 dark:bg-skyBlue-dark/10 text-skyBlue-dark dark:text-skyBlue-light',
                              'bg-mintGreen-light/10 dark:bg-mintGreen-dark/10 text-mintGreen-dark dark:text-mintGreen-light',
                              'bg-creamYellow-light/10 dark:bg-creamYellow-dark/10 text-creamYellow-dark dark:text-creamYellow-light',
                            ];
                            return (
                              <span
                                key={tag}
                                className={`px-2 py-0.5 rounded-full text-xs ${colors[index % colors.length]}`}
                              >
                                {tag}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-teal-600/70 dark:text-teal-200/70">
                <p>{t('app.dashboard.pendingTasks.noTasks')}</p>
                <Link href="/app/tasks/new">
                  <Button
                    variant="text"
                    className="mt-2 text-teal-700 dark:text-teal-200 hover:text-teal-800 dark:hover:text-teal-100"
                  >
                    {t('app.dashboard.pendingTasks.createFirst')}
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
