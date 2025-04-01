'use client';

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

import { FormEvent, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useRouter } from 'next/navigation';

import { JournalEntryForm } from '@/components/JournalEntryForm';
import { JournalDetailHeader } from '@/components/journal/JournalDetailHeader';
import { auth, db } from '@/lib/firebase';
import { showSuccess } from '@/lib/toast';
import { Tag } from '@/models/tag';

export default function NewJournalEntryPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError('You must be logged in to create a journal entry');
      return;
    }

    if (!content.trim()) {
      setError('Journal content is required');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const entryData = {
        title: title.trim() || `Journal Entry - ${new Date().toLocaleDateString()}`,
        content: content.trim(),
        mood: mood || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        tags: tags.trim() ? tags.split(',').map(tag => tag.trim()) : [],
      };

      await addDoc(collection(db, 'users', user.uid, 'journal'), entryData);

      // Show success notification
      const entryTitle = title.trim() || `Journal Entry - ${new Date().toLocaleDateString()}`;
      showSuccess(`Journal entry "${entryTitle}" created successfully!`);

      router.push('/app/journal');
    } catch (error) {
      console.error('Error adding journal entry:', error);
      setError('Failed to save journal entry. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <JournalDetailHeader title="New Journal Entry" />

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
        submitButtonText="Save Entry"
        cancelButtonText="Cancel"
        cancelButtonHref="/app/journal"
      />
    </div>
  );
}
