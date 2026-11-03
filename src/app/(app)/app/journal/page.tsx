'use client';

import { observer } from 'mobx-react-lite';

import { MouseEvent, useEffect, useState } from 'react';

import { JournalEntryList } from '@/components/journal/JournalEntryList';
import { JournalFilters } from '@/components/journal/JournalFilters';
import { NewJournalModal } from '@/components/journal/NewJournalModal';
import { AppPage } from '@/components/layout/AppPage';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { JournalStore, TagStore, UserStore } from '@/stores';
import { hasReachedJournalLimit } from '@/utils/subscriptionLimits';

const handleDateSelect = (date: Date) => {
  JournalStore.setSelectedDate(date);
};

const JournalPage = observer(() => {
  const { t } = useTranslation();
  const { entries, loading } = JournalStore;
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  // Fetch entries when component mounts
  useEffect(() => {
    // Call the method directly on the store
    JournalStore.fetchEntries();
    TagStore.fetchTags();
    // Deep link from the dashboard quick-add ("Open full editor")
    const params = new URLSearchParams(window.location.search);
    if (params.get('new') === '1') {
      window.history.replaceState(null, '', window.location.pathname);
      if (!hasReachedJournalLimit(JournalStore.entries.length, UserStore.currentUser?.isPremium)) {
        setShowNewModal(true);
      } else {
        setShowLimitDialog(true);
      }
    }
  }, []);

  const handleCreateNewClick = (e: MouseEvent) => {
    e.preventDefault();
    if (hasReachedJournalLimit(entries.length, UserStore.currentUser?.isPremium)) {
      setShowLimitDialog(true);
    } else {
      setShowNewModal(true);
    }
  };

  const handleToggleCalendar = () => {
    setShowCalendar(prev => !prev);
    if (showCalendar) {
      JournalStore.setSelectedDate(null);
    }
  };

  if (loading && !entries.length) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" color="earth" showText={true} />
      </div>
    );
  }

  return (
    <AppPage>
      <NewJournalModal isOpen={showNewModal} onClose={() => setShowNewModal(false)} />
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="journal"
      />
      <PageHeader
        title={t('app.journal.title')}
        actions={
          <Button
            variant="primary"
            className="flex w-full items-center gap-2 sm:w-auto"
            onClick={handleCreateNewClick}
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
        }
      />

      <div className="space-y-6">
        <JournalFilters onToggleCalendar={handleToggleCalendar} showCalendar={showCalendar} />
        <JournalEntryList showCalendar={showCalendar} onDateSelect={handleDateSelect} />
      </div>
    </AppPage>
  );
});

export default JournalPage;
