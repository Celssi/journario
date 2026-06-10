'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';

import { FormEvent, useEffect, useReducer } from 'react';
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

type PageState = {
  loading: boolean;
  saving: boolean;
  error: string;
  title: string;
  description: string;
  dueDate: Date | null;
  dueTime: string;
  priority: Priority;
  tags: string[];
  recurrence: TaskRecurrence;
};

const initialRecurrence: TaskRecurrence = {
  frequency: 'none',
  interval: 1,
  scheduleType: 'fromDueDate',
};

const initialState: PageState = {
  loading: true,
  saving: false,
  error: '',
  title: '',
  description: '',
  dueDate: null,
  dueTime: '',
  priority: 'medium',
  tags: [],
  recurrence: initialRecurrence,
};

type PageAction =
  | { type: 'loadStart' }
  | {
      type: 'loadSuccess';
      payload: Omit<PageState, 'loading' | 'saving' | 'error'>;
    }
  | { type: 'loadError'; error: string }
  | { type: 'setField'; field: 'title' | 'description' | 'dueTime' | 'priority'; value: string }
  | { type: 'setDueDate'; value: Date | null }
  | { type: 'setTags'; value: string[] }
  | { type: 'setRecurrence'; value: TaskRecurrence }
  | { type: 'setError'; error: string }
  | { type: 'saveStart' }
  | { type: 'saveError'; error: string };

function pageReducer(state: PageState, action: PageAction): PageState {
  switch (action.type) {
    case 'loadStart':
      return { ...state, loading: true, error: '' };
    case 'loadSuccess':
      return { ...state, loading: false, error: '', ...action.payload };
    case 'loadError':
      return { ...state, loading: false, error: action.error };
    case 'setField':
      return { ...state, [action.field]: action.value };
    case 'setDueDate':
      return { ...state, dueDate: action.value };
    case 'setTags':
      return { ...state, tags: action.value };
    case 'setRecurrence':
      return { ...state, recurrence: action.value };
    case 'setError':
      return { ...state, error: action.error };
    case 'saveStart':
      return { ...state, saving: true, error: '' };
    case 'saveError':
      return { ...state, saving: false, error: action.error };
    default:
      return state;
  }
}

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

export default function EditTaskPage() {
  const [user] = useAuthState(auth);
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams();
  const [state, dispatch] = useReducer(pageReducer, initialState);

  const handleTagsChange = (value: string | Tag[]) => {
    if (typeof value === 'string') {
      dispatch({ type: 'setTags', value: value.split(',').map(tag => tag.trim()) });
    } else {
      dispatch({ type: 'setTags', value: value.map(tag => tag.name) });
    }
  };

  const handleDueDateChange = (value: string) => {
    dispatch({ type: 'setDueDate', value: value ? new Date(value) : null });
  };

  useEffect(() => {
    const fetchTask = async () => {
      if (!user || !params?.id) return;

      try {
        dispatch({ type: 'loadStart' });

        const taskRef = doc(db, 'users', user.uid, 'tasks', params.id as string);
        const taskSnap = await getDoc(taskRef);

        if (!taskSnap.exists()) {
          dispatch({ type: 'loadError', error: t('app.tasks.errors.notFound') });
          return;
        }

        const data = taskSnap.data();
        dispatch({
          type: 'loadSuccess',
          payload: {
            title: data.title,
            description: data.description || '',
            dueDate: data.dueDate ? data.dueDate.toDate() : null,
            dueTime: data.dueTime || '',
            priority: data.priority || 'medium',
            tags: data.tags || [],
            recurrence: data.recurrence
              ? {
                  frequency: data.recurrence.frequency,
                  interval: data.recurrence.interval,
                  endDate: data.recurrence.endDate ? data.recurrence.endDate.toDate() : null,
                  scheduleType: data.recurrence.scheduleType || null,
                }
              : initialRecurrence,
          },
        });
      } catch (error) {
        console.error('Error fetching task:', error);
        const message = t('app.tasks.errors.loadFailed');
        dispatch({ type: 'loadError', error: message });
        showError(message);
      }
    };

    fetchTask();
  }, [user, params?.id, t]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !params?.id) {
      dispatch({ type: 'setError', error: t('app.tasks.errors.mustBeLoggedIn') });
      return;
    }

    if (!state.title.trim()) {
      dispatch({ type: 'setError', error: t('app.tasks.errors.titleRequired') });
      return;
    }

    try {
      dispatch({ type: 'saveStart' });

      const taskRef = doc(db, 'users', user.uid, 'tasks', params.id as string);
      await updateDoc(
        taskRef,
        sanitizeForFirebase({
          title: state.title.trim(),
          description: state.description.trim() || '',
          priority: state.priority,
          tags: state.tags,
          dueDate: state.dueDate ? new Date(state.dueDate) : null,
          dueTime: state.dueTime || null,
          updatedAt: new Date(),
          recurrence: convertToFirestoreRecurrence(state.recurrence),
        })
      );

      showSuccess(t('app.tasks.toasts.updated', { title: state.title }));

      router.push('/app/tasks');
    } catch (error) {
      console.error('Error updating task:', error);
      const message = t('app.tasks.errors.updateFailed');
      dispatch({ type: 'saveError', error: message });
      showError(message);
    }
  };

  if (state.loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] max-w-3xl mx-auto">
        <LoadingSpinner size="lg" showText={true} />
      </div>
    );
  }

  if (state.error && !state.title) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <Card>
          <CardContent className="p-6">
            <EmptyState>
              <p className="text-blue-600/70 dark:text-blue-400/70">{state.error}</p>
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
        title={state.title}
        description={state.description}
        dueDate={state.dueDate ? state.dueDate.toISOString().split('T')[0] : ''}
        dueTime={state.dueTime}
        priority={state.priority}
        tags={state.tags.join(', ')}
        error={state.error}
        isSubmitting={state.saving}
        onSubmit={handleSubmit}
        onTitleChange={value => dispatch({ type: 'setField', field: 'title', value })}
        onDescriptionChange={value => dispatch({ type: 'setField', field: 'description', value })}
        onDueDateChange={handleDueDateChange}
        onDueTimeChange={value => dispatch({ type: 'setField', field: 'dueTime', value })}
        onPriorityChange={value =>
          dispatch({ type: 'setField', field: 'priority', value: value as Priority })
        }
        onTagsChange={handleTagsChange}
        recurrence={{
          frequency: state.recurrence.frequency,
          interval: state.recurrence.interval,
          endDate: state.recurrence.endDate
            ? state.recurrence.endDate.toISOString().split('T')[0]
            : null,
          scheduleType: state.recurrence.scheduleType || 'fromDueDate',
        }}
        onRecurrenceChange={newRecurrence => {
          dispatch({
            type: 'setRecurrence',
            value: {
              ...state.recurrence,
              ...newRecurrence,
              endDate: newRecurrence.endDate ? new Date(newRecurrence.endDate) : null,
              scheduleType: newRecurrence.scheduleType || 'fromDueDate',
            },
          });
        }}
        submitButtonText={t('common.save')}
      />
    </div>
  );
}
