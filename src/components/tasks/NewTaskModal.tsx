'use client';

import { X } from 'lucide-react';

import { FormEvent, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { TaskForm } from '@/components/tasks/TaskForm';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { sanitizeForFirebase } from '@/lib/sanitizeFirebaseData';
import { Tag } from '@/models/tag';
import { Priority, RecurrenceFrequency } from '@/models/task';
import { TasksStore } from '@/stores';

interface NewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

export function NewTaskModal({ isOpen, onClose, onCreated }: NewTaskModalProps) {
  const [user] = useAuthState(auth);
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

  const handleTagsChange = (value: string | Tag[]) => {
    if (typeof value === 'string') {
      setTags(value);
    } else {
      setTags(value.map(tag => tag.name).join(', '));
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setDueTime('');
    setPriority('medium');
    setTags('');
    setRecurrence({ frequency: 'none', scheduleType: 'fromDueDate' });
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const convertToFirestoreRecurrence = (rec: typeof recurrence) => {
    if (rec.frequency === 'none') return null;
    return {
      frequency: rec.frequency,
      interval: rec.interval || 1,
      endDate: rec.endDate ? new Date(rec.endDate) : null,
      scheduleType: rec.scheduleType || null,
    };
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError(t('app.tasks.errors.mustBeLoggedIn'));
      return;
    }

    if (!title.trim()) {
      setError(t('app.tasks.errors.titleRequired'));
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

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

      resetForm();
      onCreated?.();
      onClose();
    } catch (error) {
      console.error('Error adding task:', error);
      setError(t('app.tasks.errors.saveFailed'));
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="task"
      />

      {/* Overlay */}
      <div className="fixed inset-0 z-[60] overflow-y-auto">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />

        {/* Modal */}
        <div className="relative min-h-full flex items-end sm:items-start justify-center sm:p-4 sm:pt-[8vh]">
          <div className="relative w-full sm:max-w-3xl bg-white dark:bg-slate-800 sm:rounded-xl shadow-xl border-t sm:border border-gray-200 dark:border-gray-700/50 max-h-[95vh] sm:max-h-[85vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-slate-800">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {t('app.tasks.newTask')}
              </h2>
              <button
                onClick={handleClose}
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-6">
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
                showCancelButton={false}
                recurrence={recurrence}
                onRecurrenceChange={setRecurrence}
                inModal
                onCancelClick={handleClose}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
