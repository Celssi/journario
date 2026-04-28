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
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTranslation } from '@/hooks/useTranslation';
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
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState<string[]>([]);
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
          setError(t('app.tasks.errors.notFound'));
          setLoading(false);
          return;
        }

        const data = taskSnap.data();
        setTitle(data.title);
        setDescription(data.description || '');
        setDueDate(data.dueDate ? data.dueDate.toDate() : null);
        setDueTime(data.dueTime || '');
        setPriority(data.priority || 'medium');
        setTags(data.tags || []);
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
        setError(t('app.tasks.errors.loadFailed'));
        showError(t('app.tasks.errors.loadFailed'));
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
      setError(t('app.tasks.errors.mustBeLoggedIn'));
      return;
    }

    if (!title.trim()) {
      setError(t('app.tasks.errors.titleRequired'));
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
          dueTime: dueTime || null,
          updatedAt: new Date(),
          recurrence: convertToFirestoreRecurrence(recurrence),
        })
      );

      // Show success notification
      showSuccess(t('app.tasks.toasts.updated', { title }));

      router.push('/app/tasks');
    } catch (error) {
      console.error('Error updating task:', error);
      setError(t('app.tasks.errors.updateFailed'));
      showError(t('app.tasks.errors.updateFailed'));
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
        <Card>
          <CardContent className="p-6">
            <EmptyState>
              <p className="text-blue-600/70 dark:text-blue-400/70">{error}</p>
              <Link href={params?.id ? `/app/tasks/${params.id}` : '/app/tasks'}>
                <Button variant="text" className="mt-4">
                  {t('app.tasks.backToTasks')}
                </Button>
              </Link>
            </EmptyState>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <TaskDetailHeader title={t('app.tasks.editTask')} />

      <TaskForm
        title={title}
        description={description}
        dueDate={dueDate ? dueDate.toISOString().split('T')[0] : ''}
        dueTime={dueTime}
        priority={priority}
        tags={tags.join(', ')}
        error={error}
        isSubmitting={saving}
        onSubmit={handleSubmit}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
        onDueDateChange={handleDueDateChange}
        onDueTimeChange={setDueTime}
        onPriorityChange={setPriority}
        onTagsChange={handleTagsChange}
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
        submitButtonText={t('common.save')}
      />
    </div>
  );
}
