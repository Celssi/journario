'use client';

import { observer } from 'mobx-react-lite';

import { MouseEvent, useEffect, useState } from 'react';

import { JournalEntryList } from '@/components/journal/JournalEntryList';
import { JournalFilters } from '@/components/journal/JournalFilters';
import { NewJournalModal } from '@/components/journal/NewJournalModal';
import { AppPage } from '@/components/layout/AppPage';
import { PageSkeleton } from '@/components/ui/AppShellSkeleton';
import { Button } from '@/components/ui/Button';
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
  const [pendingNewEntry, setPendingNewEntry] = useState(false);
  const authUid = UserStore.currentUser?.uid;
  const { hasLoaded } = JournalStore;
  const { premiumResolved } = UserStore;

  // Fetch entries once the signed-in user is known (auth may resolve after mount).
  useEffect(() => {
    if (!authUid) return;
    JournalStore.fetchEntries();
    TagStore.fetchTags();
  }, [authUid]);

  // Deep link from the dashboard quick-add ("Open full editor"): remember the intent,
  // then decide only after entries and the premium flag are known so the free-tier
  // limit is applied exactly like the "New entry" button.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('new') === '1') {
      window.history.replaceState(null, '', window.location.pathname);
      setPendingNewEntry(true);
    }
  }, []);

  useEffect(() => {
    if (!pendingNewEntry || !hasLoaded || loading || !premiumResolved) return;
    setPendingNewEntry(false);
    if (hasReachedJournalLimit(JournalStore.entries.length, UserStore.currentUser?.isPremium)) {
      setShowLimitDialog(true);
    } else {
      setShowNewModal(true);
    }
  }, [pendingNewEntry, hasLoaded, loading, premiumResolved]);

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

  if (!entries.length && (loading || (!hasLoaded && !JournalStore.error))) {
    return <PageSkeleton variant="list" />;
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
