'use client';

import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft } from 'lucide-react';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';

interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
  dueDate?: Date;
  priority?: 'low' | 'medium' | 'high';
  tags?: string[];
}

export default function TaskPage() {
  const [user] = useAuthState(auth);
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [task, setTask] = useState<Task | null>(null);

  useEffect(() => {
    const fetchTask = async () => {
      if (!user || !params?.id) return;

      try {
        setLoading(true);
        setError('');

        const taskDoc = await getDoc(doc(db, 'users', user.uid, 'tasks', params.id as string));
        if (!taskDoc.exists()) {
          setError('Task not found');
          return;
        }

        const taskData = taskDoc.data();
        setTask({
          id: taskDoc.id,
          ...taskData,
          createdAt: taskData.createdAt?.toDate(),
          dueDate: taskData.dueDate?.toDate(),
        } as Task);
      } catch (err) {
        console.error('Error fetching task:', err);
        setError('Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [user, params?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] max-w-3xl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-600/70 dark:text-teal-200/70">Loading task...</p>
        </div>
      </div>
    );
  }

  if (error || !task) {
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
              <p className="text-teal-600/70 dark:text-teal-200/70">{error || 'Task not found'}</p>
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
            variant="primary"
            className="bg-teal-100 hover:bg-teal-200 dark:bg-teal-200/10 dark:hover:bg-teal-200/20 text-teal-700 dark:text-teal-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 mr-2"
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
            Edit Task
          </Button>
        </Link>
      </div>

      <Card className="bg-gradient-to-br from-teal-50 to-teal-100/80 dark:from-teal-900/40 dark:to-teal-800/30 shadow-lg shadow-teal-100/50 dark:shadow-teal-900/30 hover:shadow-xl hover:shadow-teal-100/60 dark:hover:shadow-teal-900/40 transition-all duration-300 rounded-2xl border-none">
        <CardContent className="p-4">
          {task.priority && (
            <div
              className={`px-2 py-0.5 text-xs rounded-full w-fit mb-4 ${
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

          <h1 className="text-2xl font-bold text-teal-700 dark:text-teal-200 mb-4">{task.title}</h1>
          {task.description && (
            <p className="text-teal-600/70 dark:text-teal-200/70 mb-4">{task.description}</p>
          )}
          <div className="flex flex-wrap gap-4">
            {task.dueDate && (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-teal-700 dark:text-teal-200">Due:</span>
                <span className="text-sm text-teal-600/70 dark:text-teal-200/70">
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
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
