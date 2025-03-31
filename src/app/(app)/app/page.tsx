'use client';

import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { MiniCard } from '@/components/ui/MiniCard';
import { RecentList } from '@/components/ui/RecentList';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';
import { Task as TaskType, groupTasks } from '@/utils/tasks';

interface JournalEntry {
  id: string;
  title?: string;
  content: string;
  createdAt: Date;
  mood?: string;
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
  const [pendingTasks, setPendingTasks] = useState<TaskType[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalJournalEntries: 0,
    completedTasks: 0,
    pendingTasks: 0,
    streak: 0,
  });
  const { t } = useTranslation();

  const fetchData = async () => {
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
        orderBy('createdAt', 'desc')
      );
      const tasksSnapshot = await getDocs(tasksQuery);
      const tasks = tasksSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        dueDate: doc.data().dueDate?.toDate(),
        skipped: doc.data().skipped || false,
      })) as TaskType[];

      // Filter out skipped tasks and sort by priority
      const nonSkippedTasks = tasks.filter(task => !task.skipped);

      // Get today's date at midnight for comparison
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Separate today's tasks and other tasks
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

      // Sort other tasks by priority (high first)
      const priorityOrder = { high: 3, medium: 2, low: 1, undefined: 0 };
      otherTasks.sort((a, b) => {
        const priorityA = priorityOrder[a.priority || 'undefined'];
        const priorityB = priorityOrder[b.priority || 'undefined'];
        return priorityB - priorityA;
      });

      // Combine today's tasks with up to 5 other tasks
      setPendingTasks([...todaysTasks, ...otherTasks.slice(0, 5)]);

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
        skipped: doc.data().skipped || false,
      })) as TaskType[];

      setStats({
        totalJournalEntries: allEntries.length,
        completedTasks: allTasks.filter(task => task.completed).length,
        pendingTasks: allTasks.filter(task => !task.completed && !task.skipped).length,
        streak: calculateStreak(allEntries),
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user, fetchData]);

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
        <h1 className="text-4xl sm:text-3xl font-bold bg-gradient-to-r from-rose-500 to-teal-500 dark:from-rose-300 dark:to-teal-300 bg-clip-text text-transparent">
          {t('app.dashboard.title')}
          {user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}
        </h1>
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-4 w-full sm:w-auto">
          <Link href="/app/journal/new" className="w-full sm:w-auto">
            <Button
              variant="primary"
              className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-white dark:text-rose-200 w-full shadow-sm"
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
              className="flex items-center gap-2 border-2 border-teal-500 hover:border-teal-600 text-teal-700 dark:text-teal-200 w-full shadow-sm"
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
        <MiniCard
          title={t('app.dashboard.stats.journalEntries')}
          value={stats.totalJournalEntries}
          color="rose"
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
          title={t('app.dashboard.stats.completedTasks')}
          value={stats.completedTasks}
          color="teal"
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

        <MiniCard
          title={t('app.dashboard.stats.pendingTasks')}
          value={stats.pendingTasks}
          color="amber"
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
          value={stats.streak}
          color="violet"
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
            subtitle: new Date(entry.createdAt).toLocaleDateString(),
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
          createFirstHref="/app/journal/new"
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
          color="rose"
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
                    return 'bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200';
                  case 'medium':
                    return 'bg-amber-100/50 text-amber-700 dark:bg-amber-200/10 dark:text-amber-200';
                  case 'low':
                    return 'bg-emerald-100/50 text-emerald-700 dark:bg-emerald-200/10 dark:text-emerald-200';
                  default:
                    return 'bg-gray-100/50 text-gray-700 dark:bg-gray-200/10 dark:text-gray-200';
                }
              };

              return {
                ...item,
                completed: task.completed,
                isTask: true,
                icon: task.priority ? (
                  <span className={`px-2 py-0.5 text-xs rounded-full ${getPriorityColor()}`}>
                    {task.priority}
                  </span>
                ) : undefined,
              };
            }),
          }))}
          emptyText={t('app.dashboard.pendingTasks.noTasks')}
          createFirstText={t('app.dashboard.pendingTasks.createFirst')}
          createFirstHref="/app/tasks/new"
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
          color="teal"
          onTaskUpdate={fetchData}
        />
      </div>
    </div>
  );
}
