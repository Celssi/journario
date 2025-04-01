'use client';

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

import { FormEvent, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useRouter } from 'next/navigation';

import { TaskDetailHeader } from '@/components/tasks/TaskDetailHeader';
import { TaskForm } from '@/components/tasks/TaskForm';
import { auth, db } from '@/lib/firebase';
import { showSuccess } from '@/lib/toast';
import { Tag } from '@/models/tag';
import { Priority, RecurrenceFrequency } from '@/models/task';

export default function NewTaskPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState('');
  const [notificationTime, setNotificationTime] = useState('');
  const [recurrence, setRecurrence] = useState<{
    frequency: RecurrenceFrequency;
    interval?: number;
    endDate?: string;
    scheduleType?: 'fromDueDate' | 'fromCompletion';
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

      const taskData = {
        title: title.trim(),
        description: description.trim() || null,
        completed: false,
        skipped: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        priority,
        tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
        dueDate: dueDate ? new Date(dueDate) : null,
        notificationTime,
        recurrence:
          recurrence.frequency !== 'none'
            ? {
                frequency: recurrence.frequency,
                interval: recurrence.interval || 1,
                endDate: recurrence.endDate ? new Date(recurrence.endDate) : null,
                scheduleType: recurrence.scheduleType || 'fromDueDate',
              }
            : null,
      };

      await addDoc(collection(db, 'users', user.uid, 'tasks'), taskData);

      // Show success notification
      showSuccess(`Task "${title}" created successfully!`);

      router.push('/app/tasks');
    } catch (error) {
      console.error('Error adding task:', error);
      setError('Failed to add task. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <TaskDetailHeader title="New Task" />

      <TaskForm
        title={title}
        description={description}
        dueDate={dueDate}
        priority={priority}
        tags={tags}
        notificationTime={notificationTime}
        error={error}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onTitleChange={setTitle}
        onDescriptionChange={setDescription}
        onDueDateChange={setDueDate}
        onPriorityChange={setPriority}
        onTagsChange={handleTagsChange}
        onNotificationTimeChange={setNotificationTime}
        submitButtonText="Create Task"
        recurrence={recurrence}
        onRecurrenceChange={setRecurrence}
      />
    </div>
  );
}
