'use client';

import { FormEvent, useReducer } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { TaskForm } from '@/components/tasks/TaskForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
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

type RecurrenceState = {
  frequency: RecurrenceFrequency;
  interval?: number;
  endDate?: string | null;
  scheduleType?: 'fromDueDate' | 'fromCompletion' | null;
};

type FormState = {
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  priority: Priority;
  tags: string;
  recurrence: RecurrenceState;
  error: string;
  isSubmitting: boolean;
  showLimitDialog: boolean;
};

const initialRecurrence: RecurrenceState = { frequency: 'none', scheduleType: 'fromDueDate' };

const initialFormState: FormState = {
  title: '',
  description: '',
  dueDate: '',
  dueTime: '',
  priority: 'medium',
  tags: '',
  recurrence: initialRecurrence,
  error: '',
  isSubmitting: false,
  showLimitDialog: false,
};

type FormAction =
  | { type: 'reset' }
  | { type: 'setField'; field: keyof FormState; value: FormState[keyof FormState] }
  | { type: 'setTags'; value: string }
  | { type: 'setRecurrence'; value: RecurrenceState }
  | { type: 'setError'; value: string }
  | { type: 'setSubmitting'; value: boolean }
  | { type: 'setLimitDialog'; value: boolean };

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'reset':
      return { ...initialFormState, recurrence: { ...initialRecurrence } };
    case 'setField':
      return { ...state, [action.field]: action.value };
    case 'setTags':
      return { ...state, tags: action.value };
    case 'setRecurrence':
      return { ...state, recurrence: action.value };
    case 'setError':
      return { ...state, error: action.value };
    case 'setSubmitting':
      return { ...state, isSubmitting: action.value };
    case 'setLimitDialog':
      return { ...state, showLimitDialog: action.value };
    default:
      return state;
  }
}

function convertToFirestoreRecurrence(rec: RecurrenceState) {
  if (rec.frequency === 'none') return null;
  return {
    frequency: rec.frequency,
    interval: rec.interval || 1,
    endDate: rec.endDate ? new Date(rec.endDate) : null,
    scheduleType: rec.scheduleType || null,
  };
}

export function NewTaskModal({ isOpen, onClose, onCreated }: NewTaskModalProps) {
  const [user] = useAuthState(auth);
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(formReducer, initialFormState);

  const handleTagsChange = (value: string | Tag[]) => {
    if (typeof value === 'string') {
      dispatch({ type: 'setTags', value });
    } else {
      dispatch({ type: 'setTags', value: value.map(tag => tag.name).join(', ') });
    }
  };

  const handleClose = () => {
    dispatch({ type: 'reset' });
    onClose();
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      handleClose();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) {
      dispatch({ type: 'setError', value: t('app.tasks.errors.mustBeLoggedIn') });
      return;
    }

    if (!state.title.trim()) {
      dispatch({ type: 'setError', value: t('app.tasks.errors.titleRequired') });
      return;
    }

    try {
      dispatch({ type: 'setSubmitting', value: true });
      dispatch({ type: 'setError', value: '' });

      const result = await TasksStore.addTask(
        sanitizeForFirebase({
          title: state.title.trim(),
          description: state.description.trim() || '',
          priority: state.priority,
          tags: state.tags.trim() ? state.tags.split(',').map(tag => tag.trim()) : [],
          dueDate: state.dueDate ? new Date(state.dueDate) : null,
          dueTime: state.dueTime || null,
          recurrence: convertToFirestoreRecurrence(state.recurrence),
        })
      );

      if (result === 'limit-reached') {
        dispatch({ type: 'setLimitDialog', value: true });
        dispatch({ type: 'setSubmitting', value: false });
        return;
      }

      dispatch({ type: 'reset' });
      onCreated?.();
      onClose();
    } catch (error) {
      console.error('Error adding task:', error);
      dispatch({ type: 'setError', value: t('app.tasks.errors.saveFailed') });
      dispatch({ type: 'setSubmitting', value: false });
    }
  };

  return (
    <>
      <SubscriptionLimitDialog
        isOpen={state.showLimitDialog}
        onClose={() => dispatch({ type: 'setLimitDialog', value: false })}
        limitType="task"
      />

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-3xl max-h-[95vh] overflow-y-auto p-0 gap-0 border-gray-200 dark:border-gray-700/50">
          <DialogHeader className="sticky top-0 z-10 px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-slate-800">
            <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {t('app.tasks.newTask')}
            </DialogTitle>
          </DialogHeader>

          <div className="p-4 sm:p-6">
            <TaskForm
              title={state.title}
              description={state.description}
              dueDate={state.dueDate}
              dueTime={state.dueTime}
              priority={state.priority}
              tags={state.tags}
              error={state.error}
              isSubmitting={state.isSubmitting}
              onSubmit={handleSubmit}
              onTitleChange={value => dispatch({ type: 'setField', field: 'title', value })}
              onDescriptionChange={value =>
                dispatch({ type: 'setField', field: 'description', value })
              }
              onDueDateChange={value => dispatch({ type: 'setField', field: 'dueDate', value })}
              onDueTimeChange={value => dispatch({ type: 'setField', field: 'dueTime', value })}
              onPriorityChange={value => dispatch({ type: 'setField', field: 'priority', value })}
              onTagsChange={handleTagsChange}
              submitButtonText={t('app.tasks.createTask')}
              showCancelButton={false}
              recurrence={state.recurrence}
              onRecurrenceChange={value => dispatch({ type: 'setRecurrence', value })}
              inModal
              onCancelClick={handleClose}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
