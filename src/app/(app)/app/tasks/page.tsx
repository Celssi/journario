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
import { Disclosure } from '@/components/ui/Disclosure';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';
import { Task as TaskType, groupTasks } from '@/utils/tasks';

type TaskGroup = {
  title: string;
  tasks: TaskType[];
};

export default function TasksPage() {
  const [user] = useAuthState(auth);
  const [tasks, setTasks] = useState<TaskType[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [showCompleted, setShowCompleted] = useState(false);
  const [sortBy, setSortBy] = useState<'createdAt' | 'dueDate' | 'priority'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [addingTask, setAddingTask] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [uniqueTags, setUniqueTags] = useState<string[]>([]);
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
        skipped: doc.data().skipped || false,
      })) as TaskType[];

      // Extract unique tags
      const allTags = fetchedTasks.flatMap(task => task.tags || []);
      setUniqueTags([...new Set(allTags)]);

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
        skipped: false,
        priority: 'medium',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setNewTaskTitle('');
      await fetchTasks();
    } catch (error) {
      console.error('Error adding task:', error);
    } finally {
      setAddingTask(false);
    }
  };

  const groupTasksByDate = (tasksToGroup: TaskType[]): TaskGroup[] => {
    const filteredTasks = tasksToGroup.filter(
      task =>
        (!selectedTag || (task.tags && task.tags.includes(selectedTag))) &&
        (showCompleted || !task.skipped)
    );

    // Special handling for priority sorting since Firebase can't do custom ordering
    if (sortBy === 'priority') {
      const priorityOrder = { high: 3, medium: 2, low: 1, undefined: 0 };
      filteredTasks.sort((a, b) => {
        const priorityA = priorityOrder[a.priority || 'undefined'];
        const priorityB = priorityOrder[b.priority || 'undefined'];
        return sortOrder === 'asc' ? priorityA - priorityB : priorityB - priorityA;
      });
    } else if (sortBy === 'dueDate') {
      filteredTasks.sort((a, b) => {
        if (!a.dueDate) return sortOrder === 'asc' ? 1 : -1;
        if (!b.dueDate) return sortOrder === 'asc' ? -1 : 1;
        return sortOrder === 'asc'
          ? a.dueDate.getTime() - b.dueDate.getTime()
          : b.dueDate.getTime() - a.dueDate.getTime();
      });
    } else {
      filteredTasks.sort((a, b) => {
        return sortOrder === 'asc'
          ? a.createdAt.getTime() - b.createdAt.getTime()
          : b.createdAt.getTime() - a.createdAt.getTime();
      });
    }

    const groups = groupTasks(filteredTasks, t);
    return groups.map(group => ({
      title: group.title,
      tasks: group.items.map(item => {
        const task = filteredTasks.find(t => t.id === item.id);
        if (!task) {
          throw new Error(`Task not found: ${item.id}`);
        }
        return task;
      }),
    }));
  };

  if (loading && !tasks.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-600 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-800 dark:text-teal-200/70">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-amber-400 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
          {t('app.tasks.title')}
        </h1>
        <Link href="/app/tasks/new">
          <Button
            variant="primary"
            className="flex items-center gap-2 bg-teal-200 hover:bg-teal-300 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-800 dark:text-teal-200"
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
        {/* Mobile filters */}
        <div className="md:hidden">
          <Disclosure title={t('app.tasks.filters.title')} defaultOpen={false}>
            <div className="space-y-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCompleted(!showCompleted)}
                className={`flex items-center gap-2 transition-colors bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200 w-full justify-center`}
              >
                <CheckSquare className="h-4 w-4" />
                {showCompleted ? t('app.tasks.hideCompleted') : t('app.tasks.showCompleted')}
              </Button>

              <div className="space-y-4">
                <Select
                  value={selectedTag || ''}
                  onChange={e => setSelectedTag(e.target.value || null)}
                  options={[
                    { value: '', label: t('app.tasks.filters.allTags') },
                    ...uniqueTags.map(tag => ({
                      value: tag,
                      label: tag,
                    })),
                  ]}
                  fullWidth
                />

                <Select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value as 'createdAt' | 'dueDate' | 'priority')}
                  options={[
                    { value: 'createdAt', label: t('app.tasks.sortByCreated') },
                    { value: 'dueDate', label: t('app.tasks.sortByDue') },
                    { value: 'priority', label: t('app.tasks.sortByPriority') },
                  ]}
                  fullWidth
                />

                <Select
                  value={sortOrder}
                  onChange={e => setSortOrder(e.target.value as 'asc' | 'desc')}
                  options={[
                    { value: 'asc', label: t('app.tasks.sortOrderAsc') },
                    { value: 'desc', label: t('app.tasks.sortOrderDesc') },
                  ]}
                  fullWidth
                />
              </div>
            </div>
          </Disclosure>
        </div>

        {/* Desktop filters */}
        <div className="hidden md:block">
          <div className="flex flex-col gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCompleted(!showCompleted)}
              className={`flex items-center gap-2 transition-colors bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200 w-full sm:w-fit justify-center sm:justify-start`}
            >
              <CheckSquare className="h-4 w-4" />
              {showCompleted ? t('app.tasks.hideCompleted') : t('app.tasks.showCompleted')}
            </Button>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="space-y-2">
                <Select
                  value={selectedTag || ''}
                  onChange={e => setSelectedTag(e.target.value || null)}
                  options={[
                    { value: '', label: t('app.tasks.filters.allTags') },
                    ...uniqueTags.map(tag => ({
                      value: tag,
                      label: tag,
                    })),
                  ]}
                  fullWidth={false}
                />
              </div>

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
        </div>

        <form onSubmit={addTask} className="flex gap-3">
          <div className="flex gap-2 w-full max-w-2xl items-center justify-between">
            <Input
              type="text"
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              placeholder={t('app.tasks.addPlaceholder')}
              className="bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 focus:border-emerald-500 dark:focus:border-emerald-500 h-12 px-3"
              fullWidth
            />
            <Button
              type="submit"
              disabled={addingTask || !newTaskTitle.trim()}
              className="bg-gradient-to-r from-emerald-400 to-teal-400 text-white hover:from-emerald-500 hover:to-teal-500 transition-all duration-200 disabled:from-gray-400 disabled:to-gray-500 h-12"
            >
              {addingTask ? t('app.tasks.adding') : t('app.tasks.add')}
            </Button>
          </div>
        </form>

        {/* Task List */}
        <div className="space-y-8">
          {groupTasksByDate(tasks).map(group => (
            <div key={group.title} className="space-y-4">
              <h2 className="text-lg font-semibold text-teal-800 dark:text-teal-200 flex items-center gap-2">
                {group.title}
                <span className="text-sm font-normal text-teal-600 dark:text-teal-400">
                  ({group.tasks.length})
                </span>
              </h2>
              <div className="space-y-4">
                {group.tasks.map(task => (
                  <Task key={task.id} task={task} onUpdate={fetchTasks} />
                ))}
              </div>
            </div>
          ))}
          {tasks.filter(task => !selectedTag || (task.tags && task.tags.includes(selectedTag)))
            .length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">{t('app.tasks.search.noResults')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
