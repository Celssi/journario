'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';

import { FormEvent, useEffect, useReducer } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

import { JournalEntryForm } from '@/components/JournalEntryForm';
import { JournalDetailHeader } from '@/components/journal/JournalDetailHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';
import { showError, showSuccess } from '@/lib/toast';
import { Tag } from '@/models/tag';

type PageState = {
  loading: boolean;
  saving: boolean;
  error: string;
  title: string;
  content: string;
  mood: string;
  tags: string;
};

const initialState: PageState = {
  loading: true,
  saving: false,
  error: '',
  title: '',
  content: '',
  mood: '',
  tags: '',
};

type PageAction =
  | { type: 'loadStart' }
  | {
      type: 'loadSuccess';
      payload: { title: string; content: string; mood: string; tags: string };
    }
  | { type: 'loadError'; error: string }
  | { type: 'setField'; field: 'title' | 'content' | 'mood'; value: string }
  | { type: 'setTags'; value: string }
  | { type: 'setError'; error: string }
  | { type: 'saveStart' }
  | { type: 'saveError'; error: string };

function pageReducer(state: PageState, action: PageAction): PageState {
  switch (action.type) {
    case 'loadStart':
      return { ...state, loading: true, error: '' };
    case 'loadSuccess':
      return {
        ...state,
        loading: false,
        error: '',
        title: action.payload.title,
        content: action.payload.content,
        mood: action.payload.mood,
        tags: action.payload.tags,
      };
    case 'loadError':
      return { ...state, loading: false, error: action.error };
    case 'setField':
      return { ...state, [action.field]: action.value };
    case 'setTags':
      return { ...state, tags: action.value };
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

export default function EditJournalEntryPage() {
  const [user] = useAuthState(auth);
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams();
  const [state, dispatch] = useReducer(pageReducer, initialState);

  const handleTagChange = (newTags: string | Tag[]) => {
    if (typeof newTags === 'string') {
      dispatch({ type: 'setTags', value: newTags });
    } else {
      dispatch({ type: 'setTags', value: newTags.map(tag => tag.name).join(', ') });
    }
  };

  useEffect(() => {
    const fetchEntry = async () => {
      if (!user || !params?.id) return;

      try {
        dispatch({ type: 'loadStart' });

        const entryRef = doc(db, 'users', user.uid, 'journal', params.id as string);
        const entrySnap = await getDoc(entryRef);

        if (!entrySnap.exists()) {
          const message = t('app.journal.errors.notFound');
          dispatch({ type: 'loadError', error: message });
          showError(message);
          return;
        }

        const data = entrySnap.data();
        dispatch({
          type: 'loadSuccess',
          payload: {
            title: data.title,
            content: data.content,
            mood: data.mood || '',
            tags: data.tags?.join(', ') || '',
          },
        });
      } catch (error) {
        console.error('Error fetching journal entry:', error);
        const message = t('app.journal.errors.loadFailed');
        dispatch({ type: 'loadError', error: message });
        showError(message);
      }
    };

    fetchEntry();
  }, [user, params?.id, t]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !params?.id) {
      dispatch({ type: 'setError', error: t('app.journal.errors.mustBeLoggedIn') });
      return;
    }

    if (!state.title.trim()) {
      dispatch({ type: 'setError', error: t('app.journal.errors.titleRequired') });
      return;
    }

    if (!state.content.trim()) {
      dispatch({ type: 'setError', error: t('app.journal.new.errors.contentRequired') });
      return;
    }

    try {
      dispatch({ type: 'saveStart' });

      const formattedTags = state.tags
        ? state.tags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0)
        : [];

      const entryRef = doc(db, 'users', user.uid, 'journal', params.id as string);
      await updateDoc(entryRef, {
        title: state.title.trim(),
        content: state.content.trim(),
        mood: state.mood || null,
        tags: formattedTags,
        updatedAt: new Date(),
      });

      showSuccess(t('app.journal.toasts.updated', { title: state.title.trim() }));

      router.push(`/app/journal/${params.id}`);
    } catch (error) {
      console.error('Error updating journal entry:', error);
      const message = t('app.journal.errors.updateFailed');
      dispatch({ type: 'saveError', error: message });
      showError(message);
    }
  };

  if (state.loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="earth" showText={true} />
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
              <Link href={params?.id ? `/app/journal/${params.id}` : '/app/journal'}>
                <Button variant="text" className="mt-4">
                  {t('app.journal.backToJournal')}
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
      <JournalDetailHeader
        title={t('app.journal.edit.title')}
        backUrl={`/app/journal/${params?.id}`}
      />

      <JournalEntryForm
        title={state.title}
        content={state.content}
        mood={state.mood}
        tags={state.tags}
        error={state.error}
        isSubmitting={state.saving}
        onSubmitAction={handleSubmit}
        onTitleChangeAction={value => dispatch({ type: 'setField', field: 'title', value })}
        onContentChangeAction={value => dispatch({ type: 'setField', field: 'content', value })}
        onMoodChangeAction={value => dispatch({ type: 'setField', field: 'mood', value })}
        onTagsChangeAction={handleTagChange}
        submitButtonText={t('common.save')}
        cancelButtonText={t('common.cancel')}
        cancelButtonHref={`/app/journal/${params?.id}`}
        isEdit
      />
    </div>
  );
}
