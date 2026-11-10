import { parseISO } from 'date-fns';
import { observer } from 'mobx-react-lite';

import React, { useState } from 'react';

import Link from 'next/link';

import { JournalCalendar } from '@/components/journal/JournalCalendar';
import { JournalTagBadge } from '@/components/journal/JournalTagBadge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ClientDateText } from '@/components/ui/ClientDateText';
import { CollapsibleContent } from '@/components/ui/CollapsibleContent';
import { EmptyState } from '@/components/ui/EmptyState';
import { MoodChip } from '@/components/ui/MoodChip';
import { SearchEmptyState } from '@/components/ui/SearchEmptyState';
import { buttonClassName } from '@/components/ui/buttonStyles';
import { useConfirm } from '@/hooks/useConfirm';
import { useTranslation } from '@/hooks/useTranslation';
import { showError } from '@/lib/toast';
import { JournalEntry } from '@/models/journal';
import { JournalStore } from '@/stores';
import { formatClockTime } from '@/utils/formatDate';
import { formatLocalDateKey, isAutoDateTitle } from '@/utils/journalUtils';

interface JournalEntryListProps {
  className?: string;
  showCalendar?: boolean;
  onDateSelect?: (date: Date) => void;
}

export const JournalEntryList: React.FC<JournalEntryListProps> = observer(
  ({ className, showCalendar = false, onDateSelect }) => {
    const { t, language } = useTranslation();
    const { confirm } = useConfirm();
    const [isDeleting, setIsDeleting] = useState(false);

    // Get filtered entries from store
    const filteredEntries = JournalStore.getFilteredEntries();

    // Group entries by date for display
    const groupedEntries: Record<string, JournalEntry[]> = {};

    filteredEntries.forEach(entry => {
      const date = formatLocalDateKey(entry.createdAt);
      if (!groupedEntries[date]) {
        groupedEntries[date] = [];
      }
      groupedEntries[date].push(entry);
    });

    const formatGroupDate = (dateKey: string) => (
      <ClientDateText date={parseISO(dateKey)} variant="relative" />
    );

    const handleDeleteEntry = async (entryId: string) => {
      const confirmed = await confirm({
        title: t('app.journal.entry.deleteTitle'),
        description: t('app.journal.entry.deleteConfirm'),
        confirmText: t('app.journal.entry.delete'),
        variant: 'danger',
      });

      if (!confirmed) {
        return;
      }

      try {
        setIsDeleting(true);
        await JournalStore.deleteEntry(entryId);
      } catch (error) {
        console.error('Error deleting journal entry:', error);
        showError(t('app.journal.entry.deleteError'));
      } finally {
        setIsDeleting(false);
      }
    };

    const handleDateSelect = (date: Date) => {
      if (onDateSelect) {
        onDateSelect(date);
      } else {
        JournalStore.setSelectedDate(date);
      }
    };

    return (
      <div className={`space-y-6 ${className || ''}`}>
        {showCalendar && (
          <div className="mb-6">
            <JournalCalendar
              onDateSelect={handleDateSelect}
              selectedDate={JournalStore.selectedDate}
            />
          </div>
        )}

        {filteredEntries.length === 0 ? (
          JournalStore.entries.length === 0 ? (
            <EmptyState message={t('app.dashboard.recentEntries.noEntries')} />
          ) : (
            <SearchEmptyState
              query={JournalStore.searchQuery}
              hasFilters={JournalStore.hasActiveFilters}
              onClearSearch={() => JournalStore.setSearchQuery('')}
              onClearFilters={() => JournalStore.clearFilters()}
            />
          )
        ) : (
          Object.entries(groupedEntries).map(([date, dateEntries]) => (
            <div key={date}>
              <div className="mb-3 border-b border-slate-200 pb-2 dark:border-slate-700">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {formatGroupDate(date)}
                </h2>
              </div>
              <div className="space-y-3">
                {dateEntries.map(entry => (
                  <Card
                    key={entry.id}
                    className="group transition-shadow duration-200 hover:shadow-md focus-within:ring-2 focus-within:ring-blue-500/25 dark:focus-within:ring-blue-400/20"
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <CardTitle className="text-base font-semibold text-slate-900 dark:text-slate-100">
                            {isAutoDateTitle(entry.title)
                              ? t('app.journal.entryAt', {
                                  time: formatClockTime(entry.createdAt, language),
                                })
                              : entry.title}
                          </CardTitle>
                          <MoodChip mood={entry.mood} />
                        </div>
                        <div className="flex items-center gap-0.5 self-center opacity-100 transition-opacity duration-200">
                          <Link
                            href={`/app/journal/${entry.id}/edit`}
                            aria-label={t('app.journal.edit.button')}
                            title={t('app.journal.edit.button')}
                            className={buttonClassName(
                              'text',
                              'sm',
                              'h-11 w-11 shrink-0 p-0 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400'
                            )}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-6 w-6"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              aria-hidden
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </Link>
                          <Button
                            variant="text"
                            size="sm"
                            onClick={e => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDeleteEntry(entry.id);
                            }}
                            className="h-11 w-11 shrink-0 p-0 text-slate-400 hover:text-red-500"
                            aria-label={t('app.journal.entry.delete')}
                          >
                            {isDeleting ? (
                              <div className="h-6 w-6 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                            ) : (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                aria-hidden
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
                      <CardContent>
                        <CollapsibleContent
                          content={entry.content}
                          className="prose prose-sm text-slate-600 dark:prose-invert dark:text-slate-300"
                          buttonClassName="mt-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                        />
                        {entry.tags && entry.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {entry.tags.map((tag, index) => (
                              <JournalTagBadge key={tag} tag={tag} index={index} />
                            ))}
                          </div>
                        )}
                        {isAutoDateTitle(entry.title) ? null : (
                          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                            {formatClockTime(entry.createdAt, language)}
                          </p>
                        )}
                      </CardContent>
                    </Link>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    );
  }
);
