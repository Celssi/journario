'use client';

import { FormEvent, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useRouter } from 'next/navigation';

import { JournalEntryForm } from '@/components/JournalEntryForm';
import { JournalDetailHeader } from '@/components/journal/JournalDetailHeader';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { Tag } from '@/models/tag';
import { JournalStore } from '@/stores';

export default function NewJournalEntryPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const [tags, setTags] = useState('');

  // Handle Tag[] or string input for tags
  const handleTagChange = (value: string | Tag[]) => {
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

      const result = await JournalStore.addEntry(title, content, mood, tags);

      if (result === 'limit-reached') {
        setShowLimitDialog(true);
        setIsSubmitting(false);
        return;
      }

      router.push('/app/journal');
    } catch (error) {
      console.error('Error adding journal entry:', error);
      setError(t('app.journal.new.errors.saveError'));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="journal"
      />
      <JournalDetailHeader title={t('app.journal.new.title')} />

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
        cancelButtonHref="/app/journal"
      />
    </div>
  );
}
