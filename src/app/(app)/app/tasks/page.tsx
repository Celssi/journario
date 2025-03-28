'use client';

import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { CheckSquare } from 'lucide-react';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Task } from '@/components/Task';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';

type Task = {
  id: string;
  title: string;
  completed: boolean;
  dueDate?: Date;
  description?: string;
  tags?: string[];
  priority?: 'low' | 'medium' | 'high';
  createdAt: Date;
};

export default function TasksPage() {
  const [user] = useAuthState(auth);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showCompleted, setShowCompleted] = useState(false);
  const [sortBy, setSortBy] = useState<'createdAt' | 'dueDate' | 'priority'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [addingTask, setAddingTask] = useState(false);
  const { t } = useTranslation();

  const fetchTasks = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      let taskQuery;

      if (showCompleted) {
        taskQuery = query(
          collection(db, 'users', user.uid, 'tasks'),
          orderBy(sortBy === 'priority' ? 'priority' : sortBy, sortOrder)
        );
      } else {
        taskQuery = query(
          collection(db, 'users', user.uid, 'tasks'),
          where('completed', '==', false),
          orderBy(sortBy === 'priority' ? 'priority' : sortBy, sortOrder)
        );
      }

      const snapshot = await getDocs(taskQuery);
      const fetchedTasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
        dueDate: doc.data().dueDate?.toDate(),
      })) as Task[];

      // Special handling for priority sorting since Firebase can't do custom ordering
      if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1, undefined: 0 };
        fetchedTasks.sort((a, b) => {
          const priorityA = priorityOrder[a.priority || 'undefined'];
          const priorityB = priorityOrder[b.priority || 'undefined'];
          return sortOrder === 'asc' ? priorityA - priorityB : priorityB - priorityA;
        });
      }

      setTasks(fetchedTasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [user, showCompleted, sortBy, sortOrder]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !newTaskTitle.trim()) return;

    try {
      setAddingTask(true);

      await addDoc(collection(db, 'users', user.uid, 'tasks'), {
        title: newTaskTitle.trim(),
        completed: false,
        priority: 'medium',
        createdAt: serverTimestamp(),
      });

      setNewTaskTitle('');
      await fetchTasks();
    } catch (error) {
      console.error('Error adding task:', error);
    } finally {
      setAddingTask(false);
    }
  };

  const stats = {
    total: tasks.length,
    completed: tasks.filter(task => task.completed).length,
    active: tasks.filter(task => !task.completed).length,
  };

  if (loading && !tasks.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-600/70 dark:text-teal-200/70">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-200 to-amber-200 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
          {t('app.tasks.title')}
        </h1>
        <Link href="/app/tasks/new">
          <Button
            variant="primary"
            className="flex items-center gap-2 bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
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
            {t('app.tasks.newTask')}
          </Button>
        </Link>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCompleted(!showCompleted)}
            className={`flex items-center gap-2 transition-colors bg-white/80 dark:bg-white/5 border-gray-200 dark:border-gray-800 hover:bg-gray-50/80 dark:hover:bg-white/10 text-gray-700 dark:text-gray-200 w-full sm:w-fit justify-center sm:justify-start`}
          >
            <CheckSquare className="h-4 w-4" />
            {showCompleted ? t('app.tasks.hideCompleted') : t('app.tasks.showCompleted')}
          </Button>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="space-y-2">
              <Select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as 'createdAt' | 'dueDate' | 'priority')}
                options={[
                  { value: 'createdAt', label: t('app.tasks.sortByCreated') },
                  { value: 'dueDate', label: t('app.tasks.sortByDue') },
                  { value: 'priority', label: t('app.tasks.sortByPriority') },
                ]}
                fullWidth={false}
              />
            </div>

            <div className="space-y-2">
              <Select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value as 'asc' | 'desc')}
                options={[
                  { value: 'asc', label: t('app.tasks.sortOrderAsc') },
                  { value: 'desc', label: t('app.tasks.sortOrderDesc') },
                ]}
                fullWidth={false}
              />
            </div>
          </div>
        </div>

        <form onSubmit={addTask} className="flex gap-3">
          <div className="flex gap-2 w-full max-w-2xl items-center justify-between">
            <Input
              type="text"
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              placeholder={t('app.tasks.addPlaceholder')}
              className="bg-white/80 dark:bg-white/5 border-gray-200 dark:border-gray-800 focus:border-emerald-500 dark:focus:border-emerald-500"
              fullWidth
            />
            <Button
              type="submit"
              disabled={addingTask || !newTaskTitle.trim()}
              className="bg-gradient-to-r from-emerald-400 to-teal-400 text-white hover:from-emerald-500 hover:to-teal-500 transition-all duration-200 disabled:from-gray-400 disabled:to-gray-500"
            >
              {addingTask ? t('app.tasks.adding') : t('app.tasks.add')}
            </Button>
          </div>
        </form>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-teal-50 to-teal-100/80 dark:from-teal-900/40 dark:to-teal-800/30 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent>
              <p className="text-sm font-medium text-teal-700/70 dark:text-teal-200/70 mb-3">
                {t('app.tasks.stats.total')}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-teal-700 dark:text-teal-200">{stats.total}</p>
                <div className="p-2 bg-teal-200/50 dark:bg-teal-200/10 rounded-full">
                  <CheckSquare className="h-6 w-6 text-teal-700 dark:text-teal-200" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-amber-100/80 dark:from-amber-900/40 dark:to-amber-800/30 shadow-lg shadow-amber-100/50 dark:shadow-amber-900/30 hover:shadow-xl hover:shadow-amber-100/60 dark:hover:shadow-amber-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent>
              <p className="text-sm font-medium text-amber-700/70 dark:text-amber-200/70 mb-3">
                {t('app.tasks.stats.active')}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-200">
                  {stats.active}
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

          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100/80 dark:from-emerald-900/40 dark:to-emerald-800/30 shadow-lg shadow-emerald-100/50 dark:shadow-emerald-900/30 hover:shadow-xl hover:shadow-emerald-100/60 dark:hover:shadow-emerald-900/40 transition-all duration-300 rounded-2xl border-none">
            <CardContent>
              <p className="text-sm font-medium text-emerald-700/70 dark:text-emerald-200/70 mb-3">
                {t('app.tasks.stats.completed')}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-200">
                  {stats.completed}
                </p>
                <div className="p-2 bg-emerald-200/50 dark:bg-emerald-200/10 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-emerald-700 dark:text-emerald-200"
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
        </div>

        {/* Task List */}
        <div className="space-y-4">
          {tasks.length > 0 ? (
            tasks.map(task => <Task key={task.id} task={task} onUpdate={fetchTasks} />)
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">{t('app.tasks.search.noResults')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
