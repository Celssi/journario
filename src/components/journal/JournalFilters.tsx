import { observer } from 'mobx-react-lite';

import React from 'react';

import { Button } from '@/components/ui/Button';
import { ClientDateText } from '@/components/ui/ClientDateText';
import { Disclosure } from '@/components/ui/Disclosure';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { TagFilter } from '@/components/ui/TagFilter';
import { useTranslation } from '@/hooks/useTranslation';
import { moodEmojis } from '@/lib/moods';
import { JournalStore } from '@/stores';

interface JournalFiltersProps {
  className?: string;
  onToggleCalendar: () => void;
  showCalendar: boolean;
}

export const JournalFilters: React.FC<JournalFiltersProps> = observer(
  ({ className, onToggleCalendar, showCalendar }) => {
    const { t } = useTranslation();
    const {
      sortOrder,
      uniqueTags,
      uniqueMoods,
      selectedTag,
      selectedMood,
      searchQuery,
      selectedDate,
    } = JournalStore;

    return (
      <div className={`space-y-4 ${className || ''}`}>
        <div>
          <div className="min-w-0">
            <Input
              type="search"
              placeholder={t('app.journal.search.placeholder')}
              aria-label={t('app.journal.search.label')}
              value={searchQuery}
              onChange={e => JournalStore.setSearchQuery(e.target.value)}
              fullWidth
            />
          </div>
        </div>

        {/* Mobile filters */}
        <div className="md:hidden">
          <Disclosure title={t('app.journal.filters.title')} defaultOpen={false}>
            <div className="space-y-4">
              <TagFilter
                value={selectedTag}
                tags={uniqueTags}
                onChange={tag => JournalStore.setSelectedTag(tag)}
                placeholder={t('app.journal.filters.allTags')}
                ariaLabel={t('app.tasks.filters.tag')}
              />

              <Select
                value={selectedMood || ''}
                onChange={e => JournalStore.setSelectedMood(e.target.value || null)}
                options={[
                  { value: '', label: t('app.journal.filters.allMoods') },
                  ...uniqueMoods.map(mood => ({
                    value: mood,
                    label: `${moodEmojis[mood.toLowerCase()]} ${t(`app.journal.moods.${mood.toLowerCase()}`)}`,
                  })),
                ]}
                aria-label={t('app.journal.filters.mood')}
                fullWidth
              />

              <Select
                value={sortOrder}
                onChange={e => JournalStore.setSortOrder(e.target.value as 'desc' | 'asc')}
                options={[
                  { value: 'desc', label: t('app.journal.filters.sortNewest') },
                  { value: 'asc', label: t('app.journal.filters.sortOldest') },
                ]}
                aria-label={t('app.journal.filters.sort')}
                fullWidth
              />

              <div className="mt-4 w-full">
                {selectedDate && (
                  <div className="mb-2 text-sm text-blue-600 dark:text-blue-400 flex items-center justify-between">
                    <span>
                      {t('common.selectedDate')}: <ClientDateText date={selectedDate} />
                    </span>
                    <Button
                      variant="text"
                      size="sm"
                      className="h-6 w-6 flex items-center justify-center p-0"
                      onClick={() => JournalStore.setSelectedDate(null)}
                      aria-label={t('common.clearDate')}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>
                    </Button>
                  </div>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onToggleCalendar}
                  aria-pressed={showCalendar}
                  className={`w-full justify-center ${showCalendar ? 'bg-blue-600/20 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400' : ''}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-1"
                  >
                    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                    <line x1="16" x2="16" y1="2" y2="6" />
                    <line x1="8" x2="8" y1="2" y2="6" />
                    <line x1="3" x2="21" y1="10" y2="10" />
                  </svg>
                  {t('app.journal.filters.calendar')}
                </Button>
              </div>
            </div>
          </Disclosure>
        </div>

        {/* Desktop filters */}
        <div className="hidden md:flex md:w-full md:items-center md:gap-2">
          <div className="w-52 min-w-0">
            <TagFilter
              value={selectedTag}
              tags={uniqueTags}
              onChange={tag => JournalStore.setSelectedTag(tag)}
              placeholder={t('app.journal.filters.allTags')}
              ariaLabel={t('app.tasks.filters.tag')}
            />
          </div>

          <div className="w-48 min-w-0">
            <Select
              value={selectedMood || ''}
              onChange={e => JournalStore.setSelectedMood(e.target.value || null)}
              options={[
                { value: '', label: t('app.journal.filters.allMoods') },
                ...uniqueMoods.map(mood => ({
                  value: mood,
                  label: `${moodEmojis[mood.toLowerCase()]} ${t(`app.journal.moods.${mood.toLowerCase()}`)}`,
                })),
              ]}
              aria-label={t('app.journal.filters.mood')}
              fullWidth
            />
          </div>

          <div className="w-44 min-w-0">
            <Select
              value={sortOrder}
              onChange={e => JournalStore.setSortOrder(e.target.value as 'desc' | 'asc')}
              options={[
                { value: 'desc', label: t('app.journal.filters.sortNewest') },
                { value: 'asc', label: t('app.journal.filters.sortOldest') },
              ]}
              aria-label={t('app.journal.filters.sort')}
              fullWidth
            />
          </div>
          <div className="ml-auto flex flex-shrink-0 items-center gap-3">
            {selectedDate && (
              <div className="text-sm text-blue-600 dark:text-blue-400 flex items-center gap-1">
                <span>
                  <ClientDateText date={selectedDate} />
                </span>
                <Button
                  variant="text"
                  size="sm"
                  className="h-6 w-6 flex items-center justify-center p-0"
                  onClick={() => JournalStore.setSelectedDate(null)}
                  aria-label={t('common.clearDate')}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </Button>
              </div>
            )}
            <Button
              variant="outline"
              size="md"
              onClick={onToggleCalendar}
              aria-pressed={showCalendar}
              className={
                showCalendar
                  ? 'bg-blue-600/20 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400'
                  : ''
              }
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mr-1"
              >
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                <line x1="16" x2="16" y1="2" y2="6" />
                <line x1="8" x2="8" y1="2" y2="6" />
                <line x1="3" x2="21" y1="10" y2="10" />
              </svg>
              {t('app.journal.filters.calendar')}
            </Button>
          </div>
        </div>
      </div>
    );
  }
);
