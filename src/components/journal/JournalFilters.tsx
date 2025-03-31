import { observer } from 'mobx-react-lite';

import React from 'react';

import { Disclosure } from '@/components/ui/Disclosure';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useTranslation } from '@/hooks/useTranslation';
import { moodEmojis } from '@/lib/moods';
import { JournalStore } from '@/stores';

interface JournalFiltersProps {
  className?: string;
}

export const JournalFilters: React.FC<JournalFiltersProps> = observer(({ className }) => {
  const { t } = useTranslation();
  const { sortOrder, uniqueTags, uniqueMoods, selectedTag, selectedMood, searchQuery } =
    JournalStore;

  return (
    <div className={`space-y-4 ${className || ''}`}>
      <Input
        type="text"
        placeholder={t('app.journal.search.placeholder')}
        value={searchQuery}
        onChange={e => JournalStore.setSearchQuery(e.target.value)}
        className="max-w-md bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 focus:border-rose-500 dark:focus:border-rose-500 placeholder-gray-700 dark:placeholder-gray-400 h-12 px-3"
      />

      {/* Mobile filters */}
      <div className="md:hidden">
        <Disclosure title={t('app.journal.filters.title')} defaultOpen={false}>
          <div className="space-y-4">
            <Select
              value={selectedTag || ''}
              onChange={e => JournalStore.setSelectedTag(e.target.value || null)}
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
              onChange={e => JournalStore.setSelectedMood(e.target.value || null)}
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
              onChange={e => JournalStore.setSortOrder(e.target.value as 'desc' | 'asc')}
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
          onChange={e => JournalStore.setSelectedTag(e.target.value || null)}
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
          onChange={e => JournalStore.setSelectedMood(e.target.value || null)}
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
          onChange={e => JournalStore.setSortOrder(e.target.value as 'desc' | 'asc')}
          options={[
            { value: 'desc', label: t('app.journal.filters.sortNewest') },
            { value: 'asc', label: t('app.journal.filters.sortOldest') },
          ]}
        />
      </div>
    </div>
  );
});
