'use client';

import { doc, getDoc } from 'firebase/firestore';
import { Calendar, Clock } from 'lucide-react';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { useParams } from 'next/navigation';

import { JournalDetailHeader } from '@/components/journal/JournalDetailHeader';
import { JournalTagBadge } from '@/components/journal/JournalTagBadge';
import { Card, CardContent } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { RecordLoadError } from '@/components/ui/RecordLoadError';
import { SanitizedHtml } from '@/components/ui/SanitizedHtml';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';
import { moodEmojis } from '@/lib/moods';
import { JournalEntry } from '@/models/journal';
import { ErrorStore, TagStore } from '@/stores';
import { formatJournalDate } from '@/utils/journalUtils';

export default function JournalEntryPage() {
  const [user] = useAuthState(auth);
  const params = useParams();
  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    let ignore = false;

    const fetchEntry = async () => {
      if (!user || !params?.id) return;
      void TagStore.fetchTags();

      try {
        setLoading(true);
        setError('');

        const entryRef = doc(db, 'users', user.uid, 'journal', params.id as string);
        const entrySnap = await getDoc(entryRef);
        if (ignore) return;

        if (!entrySnap.exists()) {
          setError(t('app.journal.errors.notFound'));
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
        if (ignore) return;
        console.error('Error fetching journal entry:', error);
        const message = t('app.journal.errors.loadFailed');
        setError(message);
        ErrorStore.addError(message, 'JournalDetail', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchEntry();
    return () => {
      ignore = true;
    };
  }, [user, params?.id, t]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="earth" showText={true} />
      </div>
    );
  }

  if (error) {
    return (
      <RecordLoadError
        message={error}
        href="/app/journal"
        actionLabel={t('app.journal.backToJournal')}
      />
    );
  }

  if (!entry) return null;

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
      <JournalDetailHeader entryId={entry.id} showEditButton />

      <Card className="hover:shadow-md transition-shadow duration-200">
        <CardContent className="p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              {entry.title}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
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
              <SanitizedHtml html={entry.content} />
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
