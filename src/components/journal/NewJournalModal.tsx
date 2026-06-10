'use client';

import { FormEvent, useReducer } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { JournalEntryForm } from '@/components/JournalEntryForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { Tag } from '@/models/tag';
import { JournalStore } from '@/stores';

interface NewJournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

type FormState = {
  title: string;
  content: string;
  mood: string;
  tags: string;
  entryDate: string;
  error: string;
  isSubmitting: boolean;
  showLimitDialog: boolean;
};

const initialFormState: FormState = {
  title: '',
  content: '',
  mood: '',
  tags: '',
  entryDate: '',
  error: '',
  isSubmitting: false,
  showLimitDialog: false,
};

type FormAction =
  | { type: 'reset' }
  | { type: 'setField'; field: keyof FormState; value: string | boolean }
  | { type: 'setTags'; value: string }
  | { type: 'setError'; value: string }
  | { type: 'setSubmitting'; value: boolean }
  | { type: 'setLimitDialog'; value: boolean };

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'reset':
      return { ...initialFormState };
    case 'setField':
      return { ...state, [action.field]: action.value };
    case 'setTags':
      return { ...state, tags: action.value };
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

export function NewJournalModal({ isOpen, onClose, onCreated }: NewJournalModalProps) {
  const [user] = useAuthState(auth);
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(formReducer, initialFormState);

  const handleTagChange = (value: string | Tag[]) => {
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
      dispatch({ type: 'setError', value: t('app.journal.new.errors.notLoggedIn') });
      return;
    }

    if (!state.content.trim()) {
      dispatch({ type: 'setError', value: t('app.journal.new.errors.contentRequired') });
      return;
    }

    try {
      dispatch({ type: 'setSubmitting', value: true });
      dispatch({ type: 'setError', value: '' });

      const date = state.entryDate ? new Date(state.entryDate + 'T12:00:00') : undefined;
      const result = await JournalStore.addEntry(
        state.title,
        state.content,
        state.mood,
        state.tags,
        date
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
      console.error('Error adding journal entry:', error);
      dispatch({ type: 'setError', value: t('app.journal.new.errors.saveError') });
      dispatch({ type: 'setSubmitting', value: false });
    }
  };

  return (
    <>
      <SubscriptionLimitDialog
        isOpen={state.showLimitDialog}
        onClose={() => dispatch({ type: 'setLimitDialog', value: false })}
        limitType="journal"
      />

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-3xl max-h-[95vh] overflow-y-auto p-0 gap-0 border-gray-200 dark:border-gray-700/50">
          <DialogHeader className="sticky top-0 z-10 px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-slate-800">
            <DialogTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {t('app.journal.new.heading')}
            </DialogTitle>
          </DialogHeader>

          <div className="p-4 sm:p-6">
            <JournalEntryForm
              title={state.title}
              content={state.content}
              mood={state.mood}
              tags={state.tags}
              error={state.error}
              isSubmitting={state.isSubmitting}
              onSubmitAction={handleSubmit}
              onTitleChangeAction={value => dispatch({ type: 'setField', field: 'title', value })}
              onContentChangeAction={value =>
                dispatch({ type: 'setField', field: 'content', value })
              }
              onMoodChangeAction={value => dispatch({ type: 'setField', field: 'mood', value })}
              onTagsChangeAction={handleTagChange}
              submitButtonText={t('app.journal.new.save')}
              cancelButtonText={t('app.journal.new.cancel')}
              cancelButtonHref="#"
              onCancelClick={handleClose}
              entryDate={state.entryDate}
              onEntryDateChange={value => dispatch({ type: 'setField', field: 'entryDate', value })}
              inModal
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
