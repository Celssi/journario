'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';

import { FormEvent, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

import { TaskDetailHeader } from '@/components/tasks/TaskDetailHeader';
import { TaskForm } from '@/components/tasks/TaskForm';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { auth, db } from '@/lib/firebase';
import { sanitizeForFirebase } from '@/lib/sanitizeFirebaseData';
import { showError, showSuccess } from '@/lib/toast';
import { Tag } from '@/models/tag';

type Priority = 'low' | 'medium' | 'high';

interface TaskRecurrence {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'none';
  interval: number;
  endDate?: Date | null;
  scheduleType?: 'fromDueDate' | 'fromCompletion';
}

export default function EditTaskPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState<string[]>([]);
  const [notificationTime, setNotificationTime] = useState<string>('');
  const [recurrence, setRecurrence] = useState<TaskRecurrence>({
    frequency: 'none',
    interval: 1,
    scheduleType: 'fromDueDate',
  });

  // Handle tags input
  const handleTagsChange = (value: string | Tag[]) => {
    if (typeof value === 'string') {
      setTags(value.split(',').map(tag => tag.trim()));
    } else {
      setTags(value.map(tag => tag.name));
    }
  };

  // Convert date string to Date object for dueDate field
  const handleDueDateChange = (value: string) => {
    setDueDate(value ? new Date(value) : null);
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
        setDueDate(data.dueDate ? data.dueDate.toDate() : null);
        setPriority(data.priority || 'medium');
        setTags(data.tags || []);
        setNotificationTime(data.notificationTime || '');
        if (data.recurrence) {
          setRecurrence({
            frequency: data.recurrence.frequency,
            interval: data.recurrence.interval,
            endDate: data.recurrence.endDate ? data.recurrence.endDate.toDate() : null,
            scheduleType: data.recurrence.scheduleType || null,
          });
        }
      } catch (error) {
        console.error('Error fetching task:', error);
        setError('Failed to load task');
        showError('Failed to load task');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [user, params?.id]);

  // Add this helper function to convert recurrence data
  const convertToFirestoreRecurrence = (recurrence: TaskRecurrence) => {
    if (recurrence.frequency === 'none') {
      return null;
    }

    return {
      frequency: recurrence.frequency,
      interval: recurrence.interval || 1,
      endDate: recurrence.endDate ? new Date(recurrence.endDate) : null,
      scheduleType: recurrence.scheduleType || null,
    };
  };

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
      await updateDoc(
        taskRef,
        sanitizeForFirebase({
          title: title.trim(),
          description: description.trim() || '',
          priority,
          tags,
          dueDate: dueDate ? new Date(dueDate) : null,
          notificationTime,
          updatedAt: new Date(),
          recurrence: convertToFirestoreRecurrence(recurrence),
        })
      );

      // Show success notification
      showSuccess(`Task "${title}" updated successfully!`);

      router.push('/app/tasks');
    } catch (error) {
      console.error('Error updating task:', error);
      setError('Failed to update task. Please try again.');
      showError('Failed to update task. Please try again.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] max-w-3xl mx-auto">
        <LoadingSpinner size="lg" showText={true} />
      </div>
    );
  }

  if (error && !saving) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <Card className="bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-800/10 shadow-lg rounded-2xl border-none">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-teal-600/70 dark:text-teal-200/70">{error}</p>
              <Link href={params?.id ? `/app/tasks/${params.id}` : '/app/tasks'}>
                <Button
                  variant="text"
                  className="mt-4 text-teal-700 dark:text-teal-200 hover:text-teal-800 dark:hover:text-teal-100"
                >
                  Return to Task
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
      <TaskDetailHeader title="Edit Task" />

      <TaskForm
        title={title}
        description={description}
        dueDate={dueDate ? dueDate.toISOString().split('T')[0] : ''}
        priority={priority}
        tags={tags.join(', ')}
        notificationTime={notificationTime}
        error={error}
        isSubmitting={saving}
        onSubmit={handleSubmit}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
        onDueDateChange={handleDueDateChange}
        onPriorityChange={setPriority}
        onTagsChange={handleTagsChange}
        onNotificationTimeChange={setNotificationTime}
        recurrence={{
          frequency: recurrence.frequency,
          interval: recurrence.interval,
          endDate: recurrence.endDate ? recurrence.endDate.toISOString().split('T')[0] : null,
          scheduleType: recurrence.scheduleType || 'fromDueDate',
        }}
        onRecurrenceChange={newRecurrence => {
          setRecurrence({
            ...recurrence,
            ...newRecurrence,
            endDate: newRecurrence.endDate ? new Date(newRecurrence.endDate) : null,
            scheduleType: newRecurrence.scheduleType || 'fromDueDate',
          });
        }}
        submitButtonText="Update Task"
      />
    </div>
  );
}
