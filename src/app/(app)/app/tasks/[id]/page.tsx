'use client';

import { doc, getDoc } from 'firebase/firestore';
import { Calendar } from 'lucide-react';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import { TaskDetailHeader } from '@/components/tasks/TaskDetailHeader';
import { TaskPriorityBadge } from '@/components/tasks/TaskPriorityBadge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { auth, db } from '@/lib/firebase';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { Task } from '@/models/task';
import { ErrorStore } from '@/stores';
import { formatDueDateTime } from '@/utils/taskUtils';
import { useTranslation } from '@/hooks/useTranslation';

export default function TaskPage() {
  const [user] = useAuthState(auth);
  const params = useParams();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t } = useTranslation();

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
          dueTime: data.dueTime || null,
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

  // Add error to ErrorStore if it exists
  useEffect(() => {
    if (error) {
      ErrorStore.addError(error, 'TaskDetail', 'error');
    }
  }, [error]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="earth" showText={true} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-earth-primary/70 dark:text-earth-primary-dark/70">{error}</p>
              <Link href="/app/tasks">
                <Button variant="text" className="mt-4">
                  {t('app.tasks.backToTasks')}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!task) return null;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
      <TaskDetailHeader taskId={task.id} showEditButton />

      <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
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
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </svg>
                )}
              </div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{task.title}</h1>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {task.priority && <TaskPriorityBadge priority={task.priority} />}

              {task.tags?.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-earth-primary/40 dark:bg-earth-primary-dark/35 text-earth-primary dark:text-earth-primary-dark rounded text-xs font-semibold ring-1 ring-earth-primary/50 dark:ring-earth-primary-dark/45"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="space-y-4">
              {task.description && task.description.trim() !== '<p></p>' && (
                <div className="py-2 px-3 bg-white/70 dark:bg-white/5 rounded-lg">
                  <div
                    className="text-gray-700 dark:text-gray-300 prose prose-sm dark:prose-invert prose-detail"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(task.description) }}
                  ></div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4">
                {task.dueDate && (
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDueDateTime(task.dueDate, task.dueTime)}</span>
                  </div>
                )}
              </div>

              {task.recurrence && task.recurrence.frequency !== 'none' && (
                <div className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  <p>
                    Repeats {task.recurrence.frequency}{' '}
                    {task.recurrence.interval > 1 && `(every ${task.recurrence.interval})`}
                    {task.recurrence.endDate &&
                      ` until ${formatDueDateTime(task.recurrence.endDate, null)}`}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-300">
              <span>Created: {task.createdAt.toLocaleDateString()}</span>
              {task.updatedAt && <span>Updated: {task.updatedAt.toLocaleDateString()}</span>}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
