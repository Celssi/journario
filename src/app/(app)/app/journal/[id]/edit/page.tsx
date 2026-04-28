'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';

import { FormEvent, useEffect, useState } from 'react';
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

export default function EditJournalEntryPage() {
  const [user] = useAuthState(auth);
  const { t } = useTranslation();
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const [tags, setTags] = useState('');

  const handleTagChange = (newTags: string | Tag[]) => {
    if (typeof newTags === 'string') {
      setTags(newTags);
    } else {
      setTags(newTags.map(tag => tag.name).join(', '));
    }
  };

  useEffect(() => {
    const fetchEntry = async () => {
      if (!user || !params?.id) return;

      try {
        setLoading(true);
        setError('');

        const entryRef = doc(db, 'users', user.uid, 'journal', params.id as string);
        const entrySnap = await getDoc(entryRef);

        if (!entrySnap.exists()) {
          setError(t('app.journal.errors.notFound'));
          showError(t('app.journal.errors.notFound'));
          setLoading(false);
          return;
        }

        const data = entrySnap.data();
        setTitle(data.title);
        setContent(data.content);
        setMood(data.mood || '');
        setTags(data.tags?.join(', ') || '');
      } catch (error) {
        console.error('Error fetching journal entry:', error);
        setError(t('app.journal.errors.loadFailed'));
        showError(t('app.journal.errors.loadFailed'));
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
  }, [user, params?.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !params?.id) {
      setError(t('app.journal.errors.mustBeLoggedIn'));
      return;
    }

    if (!title.trim()) {
      setError(t('app.journal.errors.titleRequired'));
      return;
    }

    if (!content.trim()) {
      setError(t('app.journal.new.errors.contentRequired'));
      return;
    }

    try {
      setSaving(true);
      setError('');

      const formattedTags = tags
        ? tags
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0)
        : [];

      const entryRef = doc(db, 'users', user.uid, 'journal', params.id as string);
      await updateDoc(entryRef, {
        title: title.trim(),
        content: content.trim(),
        mood: mood || null,
        tags: formattedTags,
        updatedAt: new Date(),
      });

      // Show success notification
      showSuccess(t('app.journal.toasts.updated', { title: title.trim() }));

      router.push(`/app/journal/${params.id}`);
    } catch (error) {
      console.error('Error updating journal entry:', error);
      setError(t('app.journal.errors.updateFailed'));
      showError(t('app.journal.errors.updateFailed'));
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="earth" showText={true} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <Card>
          <CardContent className="p-6">
            <EmptyState>
              <p className="text-blue-600/70 dark:text-blue-400/70">{error}</p>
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
        title={title}
        content={content}
        mood={mood}
        tags={tags}
        error={error}
        isSubmitting={saving}
        onSubmitAction={handleSubmit}
        onTitleChangeAction={setTitle}
        onContentChangeAction={setContent}
        onMoodChangeAction={setMood}
        onTagsChangeAction={handleTagChange}
        submitButtonText={t('common.save')}
        cancelButtonText={t('common.cancel')}
        cancelButtonHref={`/app/journal/${params?.id}`}
        isEdit
      />
    </div>
  );
}
