'use client';

import { FormEvent, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useRouter } from 'next/navigation';

import { TaskDetailHeader } from '@/components/tasks/TaskDetailHeader';
import { TaskForm } from '@/components/tasks/TaskForm';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { auth } from '@/lib/firebase';
import { sanitizeForFirebase } from '@/lib/sanitizeFirebaseData';
import { Tag } from '@/models/tag';
import { Priority, RecurrenceFrequency } from '@/models/task';
import { TasksStore } from '@/stores';
import { useTranslation } from '@/hooks/useTranslation';

export default function NewTaskPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState('');
  const [recurrence, setRecurrence] = useState<{
    frequency: RecurrenceFrequency;
    interval?: number;
    endDate?: string | null;
    scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
  }>({ frequency: 'none', scheduleType: 'fromDueDate' });

  // Handle Tag[] or string input for tags
  const handleTagsChange = (value: string | Tag[]) => {
    if (typeof value === 'string') {
      setTags(value);
    } else {
      // If it's an array of Tag objects, convert to comma-separated string
      setTags(value.map(tag => tag.name).join(', '));
    }
  };

  // Helper function to convert recurrence data for Firestore
  const convertToFirestoreRecurrence = (recurrence: {
    frequency: RecurrenceFrequency;
    interval?: number;
    endDate?: string | null;
    scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
  }) => {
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

    if (!user) {
      setError('You must be logged in to add a task');
      return;
    }

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      // Use TasksStore.addTask instead of direct Firestore call to benefit from the limit check
      const result = await TasksStore.addTask(
        sanitizeForFirebase({
          title: title.trim(),
          description: description.trim() || '',
          priority,
          tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
          dueDate: dueDate ? new Date(dueDate) : null,
          dueTime: dueTime || null,
          recurrence: convertToFirestoreRecurrence(recurrence),
        })
      );

      if (result === 'limit-reached') {
        setShowLimitDialog(true);
        setIsSubmitting(false);
        return;
      }

      router.push('/app/tasks');
    } catch (error) {
      console.error('Error adding task:', error);
      setError('Failed to add task. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="task"
      />
      <TaskDetailHeader title={t('app.tasks.newTask')} />

      <TaskForm
        title={title}
        description={description}
        dueDate={dueDate}
        dueTime={dueTime}
        priority={priority}
        tags={tags}
        error={error}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
        onDueDateChange={setDueDate}
        onDueTimeChange={setDueTime}
        onPriorityChange={setPriority}
        onTagsChange={handleTagsChange}
        submitButtonText={t('app.tasks.createTask')}
        recurrence={recurrence}
        onRecurrenceChange={setRecurrence}
      />
    </div>
  );
}
