'use client';

import { doc, getDoc } from 'firebase/firestore';
import { Calendar, Clock } from 'lucide-react';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import { JournalDetailHeader } from '@/components/journal/JournalDetailHeader';
import { JournalTagBadge } from '@/components/journal/JournalTagBadge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { auth, db } from '@/lib/firebase';
import { moodEmojis } from '@/lib/moods';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import { JournalEntry } from '@/models/journal';
import { ErrorStore } from '@/stores';
import { formatJournalDate } from '@/utils/journalUtils';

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

  // Add error to ErrorStore if it exists
  useEffect(() => {
    if (error) {
      ErrorStore.addError(error, 'JournalDetail', 'error');
    }
  }, [error]);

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
        <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-earth-primary/70 dark:text-earth-primary-dark/70">{error}</p>
              <Link href="/app/journal">
                <Button variant="text" className="mt-4">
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
      <JournalDetailHeader entryId={entry.id} showEditButton />

      <Card className="bg-earth-surface dark:bg-earth-surface-dark shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl border border-earth-primary/20 dark:border-earth-primary-dark/20">
        <CardContent className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-earth-primary dark:text-earth-primary-dark mb-4">
              {entry.title}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm text-earth-primary/70 dark:text-earth-primary-dark/70">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{formatJournalDate(entry.createdAt)}</span>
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

          <div className="prose dark:prose-invert max-w-none prose-detail">
            {entry.content && entry.content.trim() !== '<p></p>' ? (
              <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(entry.content) }}></div>
            ) : null}
          </div>

          {entry.tags && entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-4">
              {entry.tags.map((tag, index) => (
                <JournalTagBadge key={tag} tag={tag} index={index} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
