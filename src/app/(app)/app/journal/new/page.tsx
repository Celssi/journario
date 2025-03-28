'use client';

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

import { FormEvent, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { auth, db } from '@/lib/firebase';

// Define mood options with emojis
const moods = [
  { value: 'happy', label: 'Happy', emoji: '😊' },
  { value: 'excited', label: 'Excited', emoji: '🤩' },
  { value: 'grateful', label: 'Grateful', emoji: '🙏' },
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'neutral', label: 'Neutral', emoji: '😐' },
  { value: 'tired', label: 'Tired', emoji: '😴' },
  { value: 'anxious', label: 'Anxious', emoji: '😰' },
  { value: 'sad', label: 'Sad', emoji: '😢' },
  { value: 'angry', label: 'Angry', emoji: '😠' },
];

export default function NewJournalEntryPage() {
  const [user] = useAuthState(auth);
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const [tags, setTags] = useState('');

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

      router.push('/app/journal');
    } catch (error) {
      console.error('Error adding journal entry:', error);
      setError('Failed to save journal entry. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-1 sm:px-4 py-2 sm:py-8 space-y-3 sm:space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-200 to-teal-200 dark:from-rose-300 dark:to-teal-300 bg-clip-text text-transparent">
          New Journal Entry
        </h1>
      </div>

      <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
        <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
          <CardContent className="p-2 sm:p-6">
            {error && (
              <div className="mb-4 p-4 bg-red-100/50 dark:bg-red-900/20 text-red-700 dark:text-red-200 rounded-lg">
                {error}
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-1"
                >
                  Title (optional)
                </label>
                <Input
                  id="title"
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Give your entry a title"
                  className="bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20"
                />
              </div>

              <div>
                <label
                  htmlFor="content"
                  className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-1"
                >
                  Content
                </label>
                <textarea
                  id="content"
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="Write your thoughts..."
                  rows={8}
                  className="w-full rounded-lg bg-white/50 dark:bg-white/5 border border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20 text-rose-700 dark:text-rose-200 placeholder:text-rose-600/50 dark:placeholder:text-rose-200/50 px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-2">
                  How are you feeling today?
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                  {moods.map(moodOption => (
                    <button
                      key={moodOption.value}
                      type="button"
                      onClick={() => setMood(moodOption.value)}
                      className={`py-2 px-3 rounded-md text-sm flex flex-col items-center ${
                        mood === moodOption.value
                          ? 'bg-rose-200/50 dark:bg-rose-200/10 text-rose-700 dark:text-rose-200 ring-2 ring-rose-300 dark:ring-rose-300/20'
                          : 'bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/5'
                      }`}
                    >
                      <span className="text-2xl mb-1">{moodOption.emoji}</span>
                      <span>{moodOption.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="tags"
                  className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-1"
                >
                  Tags
                </label>
                <Input
                  id="tags"
                  type="text"
                  value={tags}
                  onChange={e => setTags(e.target.value)}
                  placeholder="gratitude, reflection, highlight"
                  className="bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20"
                />
                <p className="mt-1 text-xs text-rose-600/70 dark:text-rose-200/70">
                  Separate tags with commas
                </p>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-4 p-6 pt-0">
            <Link href="/app/journal">
              <Button
                type="button"
                variant="outline"
                className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
              >
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-rose-100 hover:bg-rose-200 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-700 dark:text-rose-200"
            >
              {isSubmitting ? 'Saving...' : 'Save Entry'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
