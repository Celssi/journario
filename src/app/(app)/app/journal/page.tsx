'use client';

import { collection, deleteDoc, doc, getDocs, orderBy, query } from 'firebase/firestore';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { auth, db } from '@/lib/firebase';

type JournalEntry = {
  id: string;
  title: string;
  content: string;
  mood?: string;
  tags?: string[];
  createdAt: Date;
};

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

  useEffect(() => {
    fetchEntries();
  }, [user, sortOrder]);

  const fetchEntries = async () => {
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
  };

  const deleteEntry = async (entryId: string) => {
    if (
      !user ||
      !window.confirm(
        'Are you sure you want to delete this journal entry? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      const entryRef = doc(db, 'users', user.uid, 'journal', entryId);
      await deleteDoc(entryRef);

      // Update local state
      setEntries(entries.filter(entry => entry.id !== entryId));
    } catch (error) {
      console.error('Error deleting journal entry:', error);
      alert('Failed to delete journal entry. Please try again.');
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
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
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
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-400 dark:border-rose-300 mx-auto"></div>
          <p className="mt-4 text-rose-600/70 dark:text-rose-200/70">Loading journal entries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-200 to-teal-200 dark:from-rose-300 dark:to-teal-300 bg-clip-text text-transparent">
          Journal
        </h1>
        <Link href="/app/journal/new">
          <Button
            variant="primary"
            className="flex items-center gap-2 bg-rose-100 hover:bg-rose-200 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-700 dark:text-rose-200"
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
            New Entry
          </Button>
        </Link>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <Input
            type="text"
            placeholder="Search entries..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="flex-1 max-w-md bg-white/50 dark:bg-white/5 border-rose-200/50 dark:border-rose-200/10 focus:border-rose-300 dark:focus:border-rose-300/20"
          />

          <Button
            variant="outline"
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
          >
            Sort by date {sortOrder === 'desc' ? '(Newest first)' : '(Oldest first)'}
          </Button>
        </div>

        <div>
          <label className="text-sm font-medium text-rose-600/70 dark:text-rose-200/70 mb-2 block">
            Filter by tag:
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedTag(null)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                !selectedTag
                  ? 'bg-rose-200/50 dark:bg-rose-200/10 text-rose-700 dark:text-rose-200'
                  : 'bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/5'
              }`}
            >
              All
            </button>

            {uniqueTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  selectedTag === tag
                    ? 'bg-rose-200/50 dark:bg-rose-200/10 text-rose-700 dark:text-rose-200'
                    : 'bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/5'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-rose-600/70 dark:text-rose-200/70 mb-2 block">
            Filter by mood:
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedMood(null)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                !selectedMood
                  ? 'bg-rose-200/50 dark:bg-rose-200/10 text-rose-700 dark:text-rose-200'
                  : 'bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/5'
              }`}
            >
              All
            </button>

            {uniqueMoods.map(mood => (
              <button
                key={mood}
                onClick={() => setSelectedMood(mood)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  selectedMood === mood
                    ? 'bg-rose-200/50 dark:bg-rose-200/10 text-rose-700 dark:text-rose-200'
                    : 'bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 hover:bg-rose-100/50 dark:hover:bg-rose-200/5'
                }`}
              >
                {moodEmojis[mood]} {mood}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {Object.entries(groupedEntries).map(([date, entries]) => (
          <div key={date} className="space-y-4">
            <h2 className="text-lg font-semibold text-rose-600/70 dark:text-rose-200/70">
              {formatDate(date)}
            </h2>
            <div className="grid gap-4">
              {entries.map(entry => (
                <Card
                  key={entry.id}
                  className="bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-800/10 shadow-lg shadow-rose-100/50 dark:shadow-rose-900/30 hover:shadow-xl hover:shadow-rose-100/60 dark:hover:shadow-rose-900/40 transition-all duration-300 rounded-2xl border-none"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <h3 className="text-lg font-medium text-rose-700 dark:text-rose-200">
                          {entry.title || 'Untitled Entry'}
                        </h3>
                        <p className="text-rose-600/70 dark:text-rose-200/70 line-clamp-2">
                          {entry.content}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {entry.mood && (
                            <span className="text-sm bg-rose-200/50 dark:bg-rose-200/10 text-rose-700 dark:text-rose-200 px-2 py-1 rounded-lg">
                              {moodEmojis[entry.mood]} {entry.mood}
                            </span>
                          )}
                          {entry.tags?.map(tag => (
                            <span
                              key={tag}
                              className="text-sm bg-white/50 dark:bg-white/5 text-rose-600/70 dark:text-rose-200/70 px-2 py-1 rounded-lg"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/app/journal/${entry.id}`}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
                          >
                            View
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteEntry(entry.id)}
                          className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}

        {filteredEntries.length === 0 && (
          <div className="text-center py-8">
            <p className="text-rose-600/70 dark:text-rose-200/70">No journal entries found</p>
            <Link href="/app/journal/new">
              <Button
                variant="text"
                className="mt-2 text-rose-700 dark:text-rose-200 hover:text-rose-800 dark:hover:text-rose-100"
              >
                Create your first entry
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
