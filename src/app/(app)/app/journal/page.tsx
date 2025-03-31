'use client';

import { collection, deleteDoc, doc, getDocs, orderBy, query } from 'firebase/firestore';

import { useCallback, useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Disclosure } from '@/components/ui/Disclosure';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useTranslation } from '@/hooks/useTranslation';
import { auth, db } from '@/lib/firebase';
import { moodEmojis } from '@/lib/moods';

type JournalEntry = {
  id: string;
  title: string;
  content: string;
  mood?: string;
  tags?: string[];
  createdAt: Date;
};

export default function JournalPage() {
  const [user] = useAuthState(auth);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [uniqueTags, setUniqueTags] = useState<string[]>([]);
  const [uniqueMoods, setUniqueMoods] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [isDeleting, setIsDeleting] = useState(false);
  const { t } = useTranslation();

  const fetchEntries = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      const journalQuery = query(
        collection(db, 'users', user.uid, 'journal'),
        orderBy('createdAt', sortOrder)
      );

      const snapshot = await getDocs(journalQuery);
      const fetchedEntries = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      })) as JournalEntry[];

      setEntries(fetchedEntries);

      // Extract unique tags
      const allTags = fetchedEntries.flatMap(entry => entry.tags || []);
      setUniqueTags([...new Set(allTags)]);

      // Extract unique moods
      const allMoods = fetchedEntries
        .map(entry => entry.mood)
        .filter((mood): mood is string => Boolean(mood));
      setUniqueMoods([...new Set(allMoods)]);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching journal entries:', error);
      setLoading(false);
    }
  }, [user, sortOrder]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const deleteEntry = async (entryId: string) => {
    if (!user || !window.confirm(t('app.journal.entry.deleteConfirm'))) {
      return;
    }

    try {
      setIsDeleting(true);
      const entryRef = doc(db, 'users', user.uid, 'journal', entryId);
      await deleteDoc(entryRef);

      // Update local state
      setEntries(entries.filter(entry => entry.id !== entryId));
    } catch (error) {
      console.error('Error deleting journal entry:', error);
      alert(t('app.journal.entry.deleteError'));
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredEntries = entries.filter(entry => {
    let matchesSearch = true;
    let matchesTag = true;
    let matchesMood = true;

    if (searchQuery) {
      matchesSearch =
        entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.content.toLowerCase().includes(searchQuery.toLowerCase());
    }

    if (selectedTag) {
      matchesTag = entry.tags?.includes(selectedTag) || false;
    }

    if (selectedMood) {
      matchesMood = entry.mood === selectedMood;
    }

    return matchesSearch && matchesTag && matchesMood;
  });

  // Group entries by date for display
  const groupedEntries: Record<string, JournalEntry[]> = {};

  filteredEntries.forEach(entry => {
    const date = entry.createdAt.toISOString().split('T')[0];
    if (!groupedEntries[date]) {
      groupedEntries[date] = [];
    }
    groupedEntries[date].push(entry);
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return t('app.journal.date.today');
    } else if (date.toDateString() === yesterday.toDateString()) {
      return t('app.journal.date.yesterday');
    } else {
      return new Date(dateString).toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  };

  if (loading && !entries.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-600 dark:border-rose-300 mx-auto"></div>
          <p className="mt-4 text-rose-800 dark:text-rose-200/70">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-400 to-teal-400 dark:from-rose-300 dark:to-teal-300 bg-clip-text text-transparent">
          {t('app.journal.title')}
        </h1>
        <Link href="/app/journal/new">
          <Button
            variant="primary"
            className="flex items-center gap-2 bg-rose-200 hover:bg-rose-300 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-800 dark:text-rose-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            {t('app.journal.newEntry')}
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        <Input
          type="text"
          placeholder={t('app.journal.search.placeholder')}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="max-w-md bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 focus:border-rose-500 dark:focus:border-rose-500 placeholder-gray-700 dark:placeholder-gray-400 h-12 px-3"
        />

        {/* Mobile filters */}
        <div className="md:hidden">
          <Disclosure title={t('app.journal.filters.title')} defaultOpen={false}>
            <div className="space-y-4">
              <Select
                value={selectedTag || ''}
                onChange={e => setSelectedTag(e.target.value || null)}
                options={[
                  { value: '', label: t('app.journal.filters.allTags') },
                  ...uniqueTags.map(tag => ({
                    value: tag,
                    label: tag,
                  })),
                ]}
                fullWidth
              />

              <Select
                value={selectedMood || ''}
                onChange={e => setSelectedMood(e.target.value || null)}
                options={[
                  { value: '', label: t('app.journal.filters.allMoods') },
                  ...uniqueMoods.map(mood => ({
                    value: mood,
                    label: `${moodEmojis[mood.toLowerCase()]} ${t(`app.journal.moods.${mood.toLowerCase()}`)}`,
                  })),
                ]}
                fullWidth
              />

              <Select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value as 'desc' | 'asc')}
                options={[
                  { value: 'desc', label: t('app.journal.filters.sortNewest') },
                  { value: 'asc', label: t('app.journal.filters.sortOldest') },
                ]}
                fullWidth
              />
            </div>
          </Disclosure>
        </div>

        {/* Desktop filters */}
        <div className="hidden md:flex flex-wrap gap-4">
          <Select
            value={selectedTag || ''}
            onChange={e => setSelectedTag(e.target.value || null)}
            options={[
              { value: '', label: t('app.journal.filters.allTags') },
              ...uniqueTags.map(tag => ({
                value: tag,
                label: tag,
              })),
            ]}
          />

          <Select
            value={selectedMood || ''}
            onChange={e => setSelectedMood(e.target.value || null)}
            options={[
              { value: '', label: t('app.journal.filters.allMoods') },
              ...uniqueMoods.map(mood => ({
                value: mood,
                label: `${moodEmojis[mood.toLowerCase()]} ${t(`app.journal.moods.${mood.toLowerCase()}`)}`,
              })),
            ]}
          />

          <Select
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value as 'desc' | 'asc')}
            options={[
              { value: 'desc', label: t('app.journal.filters.sortNewest') },
              { value: 'asc', label: t('app.journal.filters.sortOldest') },
            ]}
          />
        </div>
      </div>

      <div className="space-y-8">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">{t('app.journal.search.noResults')}</p>
          </div>
        ) : (
          Object.entries(groupedEntries).map(([date, dateEntries]) => (
            <div key={date}>
              <h2 className="text-xl font-semibold text-rose-700 dark:text-rose-200 mb-4">
                {formatDate(date)}
              </h2>
              <div className="space-y-4">
                {dateEntries.map(entry => (
                  <Card
                    key={entry.id}
                    className="group bg-gradient-to-br from-rose-100 to-rose-50/80 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-200/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-200/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl"
                  >
                    <CardHeader className="p-4">
                      <div className="flex items-center justify-between gap-4">
                        <CardTitle className="text-lg text-rose-700 dark:text-rose-200">
                          {entry.title || t('app.journal.untitled')}
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          <Link href={`/app/journal/${entry.id}/edit`}>
                            <Button
                              variant="text"
                              size="sm"
                              className="h-10 w-10 text-gray-500 hover:text-blue-500"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </Button>
                          </Link>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={e => {
                              e.preventDefault();
                              e.stopPropagation();
                              deleteEntry(entry.id);
                            }}
                            className="h-10 w-10 text-gray-500 hover:text-red-500"
                          >
                            {isDeleting ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current"></div>
                            ) : (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <Link href={`/app/journal/${entry.id}`} className="block">
                      <CardContent className="p-4 pt-0">
                        <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap line-clamp-2">
                          {entry.content}
                        </p>
                        {entry.tags && entry.tags.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1">
                            {entry.tags.map((tag, index) => {
                              const colors = [
                                'bg-blueGray-light/30 dark:bg-blueGray-dark/10 text-blueGray-dark dark:text-blueGray-light ring-1 ring-blueGray-light/50 dark:ring-blueGray-dark/20',
                                'bg-skyBlue-light/30 dark:bg-skyBlue-dark/10 text-skyBlue-dark dark:text-skyBlue-light ring-1 ring-skyBlue-light/50 dark:ring-skyBlue-dark/20',
                                'bg-mintGreen-light/30 dark:bg-mintGreen-dark/10 text-mintGreen-dark dark:text-mintGreen-light ring-1 ring-mintGreen-light/50 dark:ring-mintGreen-dark/20',
                                'bg-creamYellow-light/30 dark:bg-creamYellow-dark/10 text-creamYellow-dark dark:text-creamYellow-light ring-1 ring-creamYellow-light/50 dark:ring-creamYellow-dark/20',
                              ];
                              return (
                                <span
                                  key={tag}
                                  className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[index % colors.length]}`}
                                >
                                  {tag}
                                </span>
                              );
                            })}
                          </div>
                        )}
                        <div className="mt-4 flex items-center justify-between text-xs text-gray-700 dark:text-gray-400">
                          <span>{formatDate(entry.createdAt.toISOString())}</span>
                          {entry.mood && (
                            <span className="text-xl" title={entry.mood}>
                              {moodEmojis[entry.mood.toLowerCase()]}
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Link>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
