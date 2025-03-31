'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ArrowLeft } from 'lucide-react';

import { FormEvent, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

import { JournalEntryForm } from '@/components/JournalEntryForm';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';
import { Tag } from '@/models/tag';

export default function EditJournalEntryPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const params = useParams() as { id: string };
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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

  useEffect(() => {
    const fetchEntry = async () => {
      if (!user || !params?.id) return;

      try {
        setLoading(true);
        setError('');

        const entryRef = doc(db, 'users', user.uid, 'journal', params.id);
        const entrySnap = await getDoc(entryRef);

        if (!entrySnap.exists()) {
          setError('Journal entry not found');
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
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
  }, [user, params.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user || !params.id) {
      setError('You must be logged in to edit an entry');
      return;
    }

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const entryRef = doc(db, 'users', user.uid, 'journal', params.id);
      await updateDoc(entryRef, {
        title: title.trim(),
        content: content.trim(),
        mood: mood || null,
        tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
        updatedAt: new Date(),
      });

      router.push(`/app/journal/${params.id}`);
    } catch (error) {
      console.error('Error updating journal entry:', error);
      setError('Failed to update entry. Please try again.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-400 dark:border-rose-300 mx-auto"></div>
          <p className="mt-4 text-rose-600/70 dark:text-rose-200/70">Loading journal entry...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <div className="flex items-center justify-between">
          <Link href={`/app/journal/${params.id}`}>
            <Button
              variant="outline"
              className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Entry
            </Button>
          </Link>
        </div>

        <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 rounded-2xl border-none">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-rose-600/70 dark:text-rose-200/70">{error}</p>
              <Link href={`/app/journal/${params.id}`}>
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
      <div className="flex items-center justify-between">
        <Link href={`/app/journal/${params.id}`}>
          <Button
            variant="outline"
            className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Entry
          </Button>
        </Link>
      </div>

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
        cancelButtonHref={`/app/journal/${params.id}`}
        isEdit
      />
    </div>
  );
}
