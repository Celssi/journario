'use client';

import { observer } from 'mobx-react-lite';

import { MouseEvent, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';

import { JournalEntryList } from '@/components/journal/JournalEntryList';
import { JournalFilters } from '@/components/journal/JournalFilters';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { JournalStore, UserStore } from '@/stores';
import { hasReachedJournalLimit } from '@/utils/subscriptionLimits';

const JournalPage = observer(() => {
  const { t } = useTranslation();
  const { entries, loading } = JournalStore;
  const router = useRouter();
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  // Fetch entries when component mounts
  useEffect(() => {
    // Call the method directly on the store
    JournalStore.fetchEntries();
  }, []); // Empty dependency array since we're using the store methods directly

  const handleCreateNewClick = (e: MouseEvent) => {
    e.preventDefault();
    // Check if user has reached journal limit
    if (hasReachedJournalLimit(entries.length, UserStore.currentUser?.isPremium)) {
      setShowLimitDialog(true);
    } else {
      router.push('/app/journal/new');
    }
  };

  const handleToggleCalendar = () => {
    setShowCalendar(prev => !prev);
    if (showCalendar) {
      JournalStore.setSelectedDate(null);
    }
  };

  const handleDateSelect = (date: Date) => {
    JournalStore.setSelectedDate(date);
  };

  if (loading && !entries.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="teal" showText={true} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8 max-w-5xl">
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="journal"
      />
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-400 to-teal-400 dark:from-rose-300 dark:to-teal-300 bg-clip-text text-transparent">
          {t('app.journal.title')}
        </h1>
        <Button
          variant="primary"
          className="flex items-center gap-2 bg-rose-200 hover:bg-rose-300 dark:bg-rose-200/10 dark:hover:bg-rose-200/20 text-rose-800 dark:text-rose-200"
          onClick={handleCreateNewClick}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t('app.journal.newEntry')}
        </Button>
      </div>

      <div className="space-y-6">
        <JournalFilters onToggleCalendar={handleToggleCalendar} showCalendar={showCalendar} />
        <JournalEntryList showCalendar={showCalendar} onDateSelect={handleDateSelect} />
      </div>
    </div>
  );
});

export default JournalPage;
