'use client';

import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, Calendar, Clock, Edit2 } from 'lucide-react';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { auth, db } from '@/lib/firebase';

// Define mood emojis mapping
const moodEmojis: Record<string, string> = {
  happy: '😊',
  excited: '🤩',
  grateful: '🙏',
  calm: '😌',
  neutral: '😐',
  tired: '😴',
  anxious: '😰',
  sad: '😢',
  angry: '😠',
};

type JournalEntry = {
  id: string;
  title: string;
  content: string;
  mood?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
};

export default function JournalEntryPage() {
  const [user] = useAuthState(auth);
  const params = useParams();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
          setLoading(false);
          return;
        }

        const data = entrySnap.data();
        setEntry({
          id: entrySnap.id,
          title: data.title,
          content: data.content,
          mood: data.mood,
          tags: data.tags,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate(),
        });
      } catch (error) {
        console.error('Error fetching journal entry:', error);
        setError('Failed to load journal entry');
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
  }, [user, params?.id]);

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
          <Link href="/app/journal">
            <Button
              variant="outline"
              className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Journal
            </Button>
          </Link>
        </div>

        <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 rounded-2xl border-none">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-rose-600/70 dark:text-rose-200/70">{error}</p>
              <Link href="/app/journal">
                <Button
                  variant="text"
                  className="mt-4 text-rose-700 dark:text-rose-200 hover:text-rose-800 dark:hover:text-rose-100"
                >
                  Return to Journal
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!entry) return null;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <Link href="/app/journal">
          <Button
            variant="outline"
            className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Journal
          </Button>
        </Link>

        <Link href={`/app/journal/${entry.id}/edit`}>
          <Button
            variant="outline"
            className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
          >
            <Edit2 className="h-4 w-4 mr-2" />
            Edit Entry
          </Button>
        </Link>
      </div>

      <Card className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none">
        <CardContent className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-rose-700 dark:text-rose-200 mb-4">
              {entry.title}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm text-rose-600/70 dark:text-rose-200/70">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{entry.createdAt.toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>
                  {entry.createdAt.toLocaleTimeString(undefined, {
                    hour12: false,
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
              {entry.mood && (
                <div className="flex items-center gap-1">
                  <span className="flex items-center gap-1">
                    <span className="text-xl">{moodEmojis[entry.mood.toLowerCase()]}</span>
                    <span>{entry.mood}</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="prose prose-rose dark:prose-invert max-w-none">
            {entry.content.split('\n').map((paragraph, index) => (
              <p key={index} className="text-rose-700 dark:text-rose-200">
                {paragraph}
              </p>
            ))}
          </div>

          {entry.tags && entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-4">
              {entry.tags.map((tag: string, index: number) => {
                const colors = [
                  'bg-blueGray-light/10 dark:bg-blueGray-dark/10 text-blueGray-dark dark:text-blueGray-light',
                  'bg-skyBlue-light/10 dark:bg-skyBlue-dark/10 text-skyBlue-dark dark:text-skyBlue-light',
                  'bg-mintGreen-light/10 dark:bg-mintGreen-dark/10 text-mintGreen-dark dark:text-mintGreen-light',
                  'bg-creamYellow-light/10 dark:bg-creamYellow-dark/10 text-creamYellow-dark dark:text-creamYellow-light',
                ];
                return (
                  <span
                    key={tag}
                    className={`px-2 py-0.5 rounded-full text-xs ${colors[index % colors.length]}`}
                  >
                    {tag}
                  </span>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
