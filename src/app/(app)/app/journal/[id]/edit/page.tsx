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
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { auth, db } from '@/lib/firebase';
import { showError, showSuccess } from '@/lib/toast';
import { Tag } from '@/models/tag';

export default function EditJournalEntryPage() {
  const [user] = useAuthState(auth);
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
          setError('Journal entry not found');
          showError('Journal entry not found');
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
        setError('Failed to load journal entry');
        showError('Failed to load journal entry');
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
  }, [user, params?.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !params?.id) {
      setError('You must be logged in to edit an entry');
      return;
    }

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    if (!content.trim()) {
      setError('Content is required');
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
      showSuccess(`Journal entry "${title.trim()}" updated successfully!`);

      router.push(`/app/journal/${params.id}`);
    } catch (error) {
      console.error('Error updating journal entry:', error);
      setError('Failed to update entry. Please try again.');
      showError('Failed to update entry. Please try again.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="rose" showText={true} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg rounded-2xl border-none">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-rose-600/70 dark:text-rose-200/70">{error}</p>
              <Link href={params?.id ? `/app/journal/${params.id}` : '/app/journal'}>
                <Button
                  variant="text"
                  className="mt-4 text-rose-700 dark:text-rose-200 hover:text-rose-800 dark:hover:text-rose-100"
                >
                  Return to Entry
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <JournalDetailHeader title="Edit Journal Entry" backUrl={`/app/journal/${params?.id}`} />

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
        submitButtonText="Save Changes"
        cancelButtonText="Cancel"
        cancelButtonHref={`/app/journal/${params?.id}`}
        isEdit
      />
    </div>
  );
}
