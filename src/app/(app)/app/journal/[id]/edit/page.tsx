'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';

import { FormEvent, useEffect, useReducer, useRef } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useParams, useRouter } from 'next/navigation';

import { JournalEntryForm } from '@/components/JournalEntryForm';
import { JournalDetailHeader } from '@/components/journal/JournalDetailHeader';
import { AppPage } from '@/components/layout/AppPage';
import { PageSkeleton } from '@/components/ui/AppShellSkeleton';
import { RecordLoadError } from '@/components/ui/RecordLoadError';
import { useTranslation } from '@/hooks/useTranslation';
import i18n from '@/i18n/config';
import { auth, db } from '@/lib/firebase';
import { showError, showSuccess } from '@/lib/toast';
import { Tag } from '@/models/tag';
import { resolveEntryTitle, retitledEntryTitle } from '@/utils/entryTitle';
import { formatLocalDateKey, toNoonTimestamp } from '@/utils/journalUtils';

type PageState = {
  loading: boolean;
  saving: boolean;
  error: string;
  title: string;
  content: string;
  mood: string;
  tags: string;
  entryDate: string;
};

const initialState: PageState = {
  loading: true,
  saving: false,
  error: '',
  title: '',
  content: '',
  mood: '',
  tags: '',
  entryDate: '',
};

type PageAction =
  | { type: 'loadStart' }
  | {
      type: 'loadSuccess';
      payload: { title: string; content: string; mood: string; tags: string; entryDate: string };
    }
  | { type: 'loadError'; error: string }
  | { type: 'setField'; field: 'title' | 'content' | 'mood' | 'entryDate'; value: string }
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
        entryDate: action.payload.entryDate,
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
  const entryDateRef = useRef<Date | null>(null);

  const handleTagChange = (newTags: string | Tag[]) => {
    if (typeof newTags === 'string') {
      dispatch({ type: 'setTags', value: newTags });
    } else {
      dispatch({ type: 'setTags', value: newTags.map(tag => tag.name).join(', ') });
    }
  };

  useEffect(() => {
    let ignore = false;

    const fetchEntry = async () => {
      if (!user || !params?.id) return;

      try {
        dispatch({ type: 'loadStart' });

        const entryRef = doc(db, 'users', user.uid, 'journal', params.id as string);
        const entrySnap = await getDoc(entryRef);
        if (ignore) return;

        if (!entrySnap.exists()) {
          const message = t('app.journal.errors.notFound');
          dispatch({ type: 'loadError', error: message });
          showError(message);
          return;
        }

        const data = entrySnap.data();
        const createdAt: Date =
          data.createdAt instanceof Date
            ? data.createdAt
            : (data.createdAt?.toDate?.() ?? new Date());
        entryDateRef.current = createdAt;
        dispatch({
          type: 'loadSuccess',
          payload: {
            title: data.title,
            content: data.content,
            mood: data.mood || '',
            tags: data.tags?.join(', ') || '',
            entryDate: formatLocalDateKey(createdAt),
          },
        });
      } catch (error) {
        if (ignore) return;
        console.error('Error fetching journal entry:', error);
        const message = t('app.journal.errors.loadFailed');
        dispatch({ type: 'loadError', error: message });
        showError(message);
      }
    };

    fetchEntry();
    return () => {
      ignore = true;
    };
  }, [user, params?.id, t]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !params?.id) {
      dispatch({ type: 'setError', error: t('app.journal.errors.mustBeLoggedIn') });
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
      // The original day stays the fallback so the automatic title is never invented.
      const previousDay = entryDateRef.current ?? new Date();
      // A chosen day is stored at noon local time, so list/calendar grouping lands on that day.
      const entryDate = toNoonTimestamp(state.entryDate) ?? previousDay;
      const title = resolveEntryTitle(
        retitledEntryTitle(state.title, previousDay, entryDate, i18n.language),
        entryDate,
        i18n.language
      );
      await updateDoc(entryRef, {
        title,
        content: state.content.trim(),
        mood: state.mood || null,
        tags: formattedTags,
        createdAt: entryDate,
        updatedAt: new Date(),
      });

      showSuccess(t('app.journal.toasts.updated', { title }));

      router.push(`/app/journal/${params.id}`);
    } catch (error) {
      console.error('Error updating journal entry:', error);
      const message = t('app.journal.errors.updateFailed');
      dispatch({ type: 'saveError', error: message });
      showError(message);
    }
  };

  if (state.loading) {
    return <PageSkeleton variant="detail" />;
  }

  if (state.error && !state.title) {
    return (
      <RecordLoadError
        message={state.error}
        href={params?.id ? `/app/journal/${params.id}` : '/app/journal'}
        actionLabel={t('app.journal.backToJournal')}
      />
    );
  }

  return (
    <AppPage narrow>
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
        entryDate={state.entryDate}
        onEntryDateChange={value => dispatch({ type: 'setField', field: 'entryDate', value })}
        allowFutureDates
      />
    </AppPage>
  );
}
