'use client';

import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, Calendar, Clock, Edit2 } from 'lucide-react';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';

type Task = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  skipped: boolean;
  dueDate?: Date;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
  recurrence?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    endDate?: Date;
    scheduleType?: 'fromDueDate' | 'fromCompletion';
  };
};

export default function TaskPage() {
  const [user] = useAuthState(auth);
  const params = useParams();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTask = async () => {
      if (!user || !params?.id) return;

      try {
        setLoading(true);
        setError('');

        const taskRef = doc(db, 'users', user.uid, 'tasks', params.id as string);
        const taskSnap = await getDoc(taskRef);

        if (!taskSnap.exists()) {
          setError('Task not found');
          setLoading(false);
          return;
        }

        const data = taskSnap.data();
        setTask({
          id: taskSnap.id,
          title: data.title,
          description: data.description,
          completed: data.completed,
          skipped: data.skipped,
          dueDate: data.dueDate?.toDate(),
          priority: data.priority,
          tags: data.tags,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate(),
          recurrence: data.recurrence
            ? {
                ...data.recurrence,
                endDate: data.recurrence.endDate?.toDate(),
              }
            : undefined,
        });
      } catch (error) {
        console.error('Error fetching task:', error);
        setError('Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [user, params?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-800 dark:text-teal-200/70">Loading task...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <div className="flex items-center justify-between">
          <Link href="/app/tasks">
            <Button
              variant="outline"
              className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tasks
            </Button>
          </Link>
        </div>

        <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 rounded-2xl border-none">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-teal-600/70 dark:text-teal-200/70">{error}</p>
              <Link href="/app/tasks">
                <Button
                  variant="text"
                  className="mt-4 text-teal-700 dark:text-teal-200 hover:text-teal-800 dark:hover:text-teal-100"
                >
                  Return to Tasks
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!task) return null;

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

  const formatDueDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();

    if (isToday) return 'Today';
    if (isTomorrow) return 'Tomorrow';

    return date.toLocaleDateString();
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/app/tasks">
          <Button
            variant="outline"
            className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tasks
          </Button>
        </Link>

        <Link href={`/app/tasks/${task.id}/edit`}>
          <Button
            variant="outline"
            className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
          >
            <Edit2 className="h-4 w-4 mr-2" />
            Edit Task
          </Button>
        </Link>
      </div>

      <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
        <CardContent className="p-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  task.completed
                    ? 'bg-emerald-500 border-emerald-500'
                    : 'border-gray-300 dark:border-gray-600'
                }`}
              >
                {task.completed && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
              <h1
                className={`text-3xl font-bold text-teal-700 dark:text-teal-200 ${
                  task.completed ? 'line-through text-gray-500' : ''
                }`}
              >
                {task.title}
              </h1>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-teal-600/70 dark:text-teal-200/70">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{task.createdAt.toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>
                  {task.createdAt.toLocaleTimeString(undefined, {
                    hour12: false,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
              {task.priority && (
                <div
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${getPriorityColor()}`}
                >
                  {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                </div>
              )}
            </div>
          </div>

          {task.description && (
            <div className="prose prose-teal dark:prose-invert max-w-none">
              {task.description.split('\n').map((paragraph, index) => (
                <p key={index} className="text-teal-700 dark:text-teal-200">
                  {paragraph}
                </p>
              ))}
            </div>
          )}

          {task.dueDate && (
            <div className="text-sm text-teal-600/70 dark:text-teal-200/70">
              Due: {formatDueDate(task.dueDate)}
              {task.recurrence && (
                <span className="ml-2 text-xs bg-teal-100/50 dark:bg-teal-200/10 text-teal-700 dark:text-teal-200 px-2 py-0.5 rounded-full">
                  {task.recurrence.frequency.charAt(0).toUpperCase() +
                    task.recurrence.frequency.slice(1)}
                  {task.recurrence.interval > 1 &&
                    ` every ${task.recurrence.interval} ${task.recurrence.frequency}s`}
                  {task.recurrence.scheduleType === 'fromCompletion' && ' from completion'}
                </span>
              )}
            </div>
          )}

          {task.skipped && (
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              This task was skipped
            </div>
          )}

          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-4">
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
        </CardContent>
      </Card>
    </div>
  );
}
