'use client';

import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';

export default function DashboardPage() {
  const [user] = useAuthState(auth);
  const [recentEntries, setRecentEntries] = useState<any[]>([]);
  const [pendingTodos, setPendingTodos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalJournalEntries: 0,
    completedTodos: 0,
    pendingTodos: 0,
    streak: 0,
  });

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
        const journalEntries = journalSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setRecentEntries(journalEntries);

        // Fetch pending todos
        const todosQuery = query(
          collection(db, 'users', user.uid, 'todos'),
          where('completed', '==', false),
          orderBy('createdAt', 'asc'),
          limit(5)
        );
        const todosSnapshot = await getDocs(todosQuery);
        const todos = todosSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setPendingTodos(todos);

        // Fetch stats
        // For a production app, you might want to store stats in a separate document
        // or compute them server-side for better performance
        const allJournalQuery = query(collection(db, 'users', user.uid, 'journal'));
        const allJournalSnapshot = await getDocs(allJournalQuery);

        const allTodosQuery = query(collection(db, 'users', user.uid, 'todos'));
        const allTodosSnapshot = await getDocs(allTodosQuery);
        const completedTodos = allTodosSnapshot.docs.filter(doc => doc.data().completed).length;

        setStats({
          totalJournalEntries: allJournalSnapshot.docs.length,
          completedTodos,
          pendingTodos: allTodosSnapshot.docs.length - completedTodos,
          streak: calculateStreak(allJournalSnapshot.docs),
        });

        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLoading(false);
      }
    }

    fetchData();
  }, [user]);

  // Calculate streak of consecutive days with journal entries
  function calculateStreak(entries: any[]) {
    if (entries.length === 0) return 0;

    const dates = entries
      .map(entry => {
        const date = entry.data().createdAt.toDate();
        return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
      })
      .sort((a, b) => b - a); // Sort in descending order

    const uniqueDates = [...new Set(dates)];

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
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-400 dark:border-rose-300 mx-auto"></div>
          <p className="mt-4 text-rose-600/70 dark:text-rose-200/70">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-200 to-teal-200 dark:from-rose-300 dark:to-teal-300 bg-clip-text text-transparent">
          Welcome{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}
        </h1>
        <div className="flex gap-4">
          <Link href="/app/journal/new">
            <Button
              variant="primary"
              className="flex items-center gap-2 bg-rose-100 hover:bg-rose-200 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-700 dark:text-rose-200"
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
              New Entry
            </Button>
          </Link>
          <Link href="/app/todos/new">
            <Button
              variant="outline"
              className="flex items-center gap-2 border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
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
              New Todo
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
          <CardContent className="pt-4">
            <p className="text-sm font-medium text-rose-700/70 dark:text-rose-200/70 mb-3">
              Journal Entries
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
          <CardContent className="pt-4">
            <p className="text-sm font-medium text-teal-700/70 dark:text-teal-200/70 mb-3">
              Completed Todos
            </p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-teal-700 dark:text-teal-200">
                {stats.completedTodos}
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
          <CardContent className="pt-4">
            <p className="text-sm font-medium text-amber-700/70 dark:text-amber-200/70 mb-3">
              Pending Todos
            </p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-amber-700 dark:text-amber-200">
                {stats.pendingTodos}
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

        <Card className="bg-gradient-to-br from-violet-50 to-violet-100/50 dark:from-violet-900/20 dark:to-violet-800/10 shadow-lg shadow-violet-100/50 dark:shadow-violet-900/30 hover:shadow-xl hover:shadow-violet-100/60 dark:hover:shadow-violet-900/40 transition-all duration-300 rounded-2xl border-none">
          <CardContent className="pt-4">
            <p className="text-sm font-medium text-violet-700/70 dark:text-violet-200/70 mb-3">
              Day Streak
            </p>
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-violet-700 dark:text-violet-200">
                {stats.streak}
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
                Recent Journal Entries
              </CardTitle>
            </div>
            <Link href="/app/journal">
              <Button
                variant="text"
                size="sm"
                className="text-rose-600/70 hover:text-rose-700 dark:text-rose-200/70 dark:hover:text-rose-200"
              >
                View All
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
                    <h3 className="font-medium text-rose-700 dark:text-rose-200">
                      {entry.title || 'Untitled Entry'}
                    </h3>
                    <p className="text-sm text-rose-600/70 dark:text-rose-200/70 mt-1">
                      {new Date(entry.createdAt.toDate()).toLocaleDateString()}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-rose-600/70 dark:text-rose-200/70">
                <p>No journal entries yet</p>
                <Link href="/app/journal/new">
                  <Button
                    variant="text"
                    className="mt-2 text-rose-700 dark:text-rose-200 hover:text-rose-800 dark:hover:text-rose-100"
                  >
                    Create your first entry
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Todos */}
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
                Pending Todos
              </CardTitle>
            </div>
            <Link href="/app/todos">
              <Button
                variant="text"
                size="sm"
                className="text-teal-600/70 hover:text-teal-700 dark:text-teal-200/70 dark:hover:text-teal-200"
              >
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {pendingTodos.length > 0 ? (
              <div className="space-y-4">
                {pendingTodos.map(todo => (
                  <Link
                    key={todo.id}
                    href={`/app/todos/${todo.id}`}
                    className="block p-4 rounded-xl bg-white/50 dark:bg-white/5 border border-teal-200/50 dark:border-teal-200/10 hover:border-teal-300 dark:hover:border-teal-300/20 transition-colors"
                  >
                    <h3 className="font-medium text-teal-700 dark:text-teal-200">{todo.title}</h3>
                    <p className="text-sm text-teal-600/70 dark:text-teal-200/70 mt-1">
                      Due:{' '}
                      {todo.dueDate
                        ? new Date(todo.dueDate.toDate()).toLocaleDateString()
                        : 'No due date'}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-teal-600/70 dark:text-teal-200/70">
                <p>No pending tasks</p>
                <Link href="/app/todos/new">
                  <Button
                    variant="text"
                    className="mt-2 text-teal-700 dark:text-teal-200 hover:text-teal-800 dark:hover:text-teal-100"
                  >
                    Create your first task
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
