'use client';

import { observer } from 'mobx-react-lite';

import { useEffect } from 'react';

import Link from 'next/link';

import { JournalEntryList } from '@/components/journal/JournalEntryList';
import { JournalFilters } from '@/components/journal/JournalFilters';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTranslation } from '@/hooks/useTranslation';
import { JournalStore } from '@/stores';

const JournalPage = observer(() => {
  const { t } = useTranslation();
  const { entries, loading } = JournalStore;

  // Fetch entries when component mounts
  useEffect(() => {
    // Call the method directly on the store
    JournalStore.fetchEntries();
  }, []); // Empty dependency array since we're using the store methods directly

  if (loading && !entries.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="teal" text={t('common.loading')} />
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

      <div className="space-y-6">
        <JournalFilters />
        <JournalEntryList />
      </div>
    </div>
  );
});

export default JournalPage;
