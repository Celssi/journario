'use client';

import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ArrowLeft } from 'lucide-react';

import { FormEvent, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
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

      <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
        <CardContent className="p-2 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-6">
            {error && (
              <div className="bg-rose-100/50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-200 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-1"
              >
                Title <span className="text-rose-500">*</span>
              </label>
              <Input
                id="title"
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Give your entry a title"
                required
                className="bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20"
              />
            </div>

            <div>
              <label
                htmlFor="content"
                className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-1"
              >
                Content <span className="text-rose-500">*</span>
              </label>
              <Textarea
                id="content"
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="Write your thoughts..."
                rows={10}
                className="bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20 px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-rose-700 dark:text-rose-200 mb-2">
                Mood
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
                placeholder="personal, thoughts, ideas"
                className="bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20"
              />
              <p className="mt-1 text-sm text-rose-600/70 dark:text-rose-200/70">
                Separate tags with commas
              </p>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Link href={`/app/journal/${params.id}`}>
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
                disabled={saving}
                className="bg-rose-100 hover:bg-rose-200 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-700 dark:text-rose-200"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
