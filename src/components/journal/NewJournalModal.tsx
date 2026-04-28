'use client';

import { X } from 'lucide-react';

import { FormEvent, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { JournalEntryForm } from '@/components/JournalEntryForm';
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

export function NewJournalModal({ isOpen, onClose, onCreated }: NewJournalModalProps) {
  const [user] = useAuthState(auth);
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const [tags, setTags] = useState('');
  const [entryDate, setEntryDate] = useState('');

  const handleTagChange = (value: string | Tag[]) => {
    if (typeof value === 'string') {
      setTags(value);
    } else {
      setTags(value.map(tag => tag.name).join(', '));
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setMood('');
    setTags('');
    setEntryDate('');
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError(t('app.journal.new.errors.notLoggedIn'));
      return;
    }

    if (!content.trim()) {
      setError(t('app.journal.new.errors.contentRequired'));
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const date = entryDate ? new Date(entryDate + 'T12:00:00') : undefined;
      const result = await JournalStore.addEntry(title, content, mood, tags, date);

      if (result === 'limit-reached') {
        setShowLimitDialog(true);
        setIsSubmitting(false);
        return;
      }

      resetForm();
      onCreated?.();
      onClose();
    } catch (error) {
      console.error('Error adding journal entry:', error);
      setError(t('app.journal.new.errors.saveError'));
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
        limitType="journal"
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
                {t('app.journal.new.heading')}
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
              <JournalEntryForm
                title={title}
                content={content}
                mood={mood}
                tags={tags}
                error={error}
                isSubmitting={isSubmitting}
                onSubmitAction={handleSubmit}
                onTitleChangeAction={setTitle}
                onContentChangeAction={setContent}
                onMoodChangeAction={setMood}
                onTagsChangeAction={handleTagChange}
                submitButtonText={t('app.journal.new.save')}
                cancelButtonText={t('app.journal.new.cancel')}
                cancelButtonHref="#"
                onCancelClick={handleClose}
                entryDate={entryDate}
                onEntryDateChange={setEntryDate}
                inModal
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
