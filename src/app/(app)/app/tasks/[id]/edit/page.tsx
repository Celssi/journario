'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ArrowLeft } from 'lucide-react';

import { FormEvent, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

import { TaskForm } from '@/components/tasks/TaskForm';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';
import { Tag } from '@/models/tag';

type Priority = 'low' | 'medium' | 'high';

export default function EditTaskPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState('');
  const [notificationTime, setNotificationTime] = useState('');
  const [recurrence, setRecurrence] = useState<{
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
    interval?: number;
    endDate?: string;
  }>({ frequency: 'none' });

  // Handle Tag[] or string input for tags
  const handleTagsChange = (value: string | Tag[]) => {
    if (typeof value === 'string') {
      setTags(value);
    } else {
      // If it's an array of Tag objects, convert to comma-separated string
      setTags(value.map(tag => tag.name).join(', '));
    }
  };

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
        setTitle(data.title);
        setDescription(data.description || '');
        setDueDate(data.dueDate ? new Date(data.dueDate.toDate()).toISOString().split('T')[0] : '');
        setPriority(data.priority || 'medium');
        setTags(data.tags?.join(', ') || '');
        setNotificationTime(data.notificationTime || '');
        if (data.recurrence) {
          setRecurrence({
            frequency: data.recurrence.frequency,
            interval: data.recurrence.interval,
            endDate: data.recurrence.endDate
              ? new Date(data.recurrence.endDate.toDate()).toISOString().split('T')[0]
              : undefined,
          });
        }
      } catch (error) {
        console.error('Error fetching task:', error);
        setError('Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [user, params?.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !params?.id) {
      setError('You must be logged in to edit a task');
      return;
    }

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const taskRef = doc(db, 'users', user.uid, 'tasks', params.id as string);
      await updateDoc(taskRef, {
        title: title.trim(),
        description: description.trim() || null,
        priority,
        tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
        dueDate: dueDate ? new Date(dueDate) : null,
        notificationTime,
        updatedAt: new Date(),
        recurrence:
          recurrence.frequency !== 'none'
            ? {
                frequency: recurrence.frequency,
                interval: recurrence.interval || 1,
                endDate: recurrence.endDate ? new Date(recurrence.endDate) : null,
              }
            : null,
      });

      router.push('/app/tasks');
    } catch (error) {
      console.error('Error updating task:', error);
      setError('Failed to update task. Please try again.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] max-w-3xl mx-auto">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teal-400 dark:border-teal-300 mx-auto"></div>
          <p className="mt-4 text-teal-600/70 dark:text-teal-200/70">Loading task...</p>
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

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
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

      <TaskForm
        title={title}
        description={description}
        dueDate={dueDate}
        priority={priority}
        tags={tags}
        notificationTime={notificationTime}
        error={error}
        isSubmitting={saving}
        onSubmit={handleSubmit}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
        onDueDateChange={setDueDate}
        onPriorityChange={setPriority}
        onTagsChange={handleTagsChange}
        onNotificationTimeChange={setNotificationTime}
        submitButtonText="Update Task"
        recurrence={recurrence}
        onRecurrenceChange={setRecurrence}
      />
    </div>
  );
}
