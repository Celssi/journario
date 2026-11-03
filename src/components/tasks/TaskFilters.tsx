import { ArrowDownWideNarrow, ArrowUpNarrowWide } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import React from 'react';

import { Disclosure } from '@/components/ui/Disclosure';
import { Select } from '@/components/ui/Select';
import { TagFilter } from '@/components/ui/TagFilter';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';

interface TaskFiltersProps {
  className?: string;
}

export const TaskFilters: React.FC<TaskFiltersProps> = observer(({ className }) => {
  const { t } = useTranslation();
  const { sortBy, sortOrder, uniqueTags, selectedTag } = TasksStore;

  return (
    <div className={className}>
      {/* Mobile filters */}
      <div className="md:hidden">
        <Disclosure title={t('app.tasks.filters.title')} defaultOpen={false}>
          <div className="space-y-4">
            <div className="space-y-4">
              <TagFilter
                value={selectedTag}
                tags={uniqueTags}
                onChange={tag => TasksStore.setSelectedTag(tag)}
                placeholder={t('app.tasks.filters.allTags')}
                ariaLabel={t('app.tasks.filters.tag')}
              />

              <Select
                value={sortBy}
                aria-label={t('app.tasks.sortBy')}
                onChange={e =>
                  TasksStore.setSortBy(e.target.value as 'createdAt' | 'dueDate' | 'priority')
                }
                options={[
                  { value: 'createdAt', label: t('app.tasks.sortByCreated') },
                  { value: 'dueDate', label: t('app.tasks.sortByDue') },
                  { value: 'priority', label: t('app.tasks.sortByPriority') },
                ]}
                fullWidth
              />

              <Select
                value={sortOrder}
                aria-label={t('app.tasks.sortOrder')}
                onChange={e => TasksStore.setSortOrder(e.target.value as 'asc' | 'desc')}
                options={[
                  { value: 'asc', label: t('app.tasks.sortOrderAsc') },
                  { value: 'desc', label: t('app.tasks.sortOrderDesc') },
                ]}
                fullWidth
              />
            </div>
          </div>
        </Disclosure>
      </div>

      {/* Desktop filters: tag filter + one sort control (field + direction toggle) */}
      <div className="hidden md:flex items-center gap-2">
        <TagFilter
          value={selectedTag}
          tags={uniqueTags}
          onChange={tag => TasksStore.setSelectedTag(tag)}
          placeholder={t('app.tasks.filters.allTags')}
          ariaLabel={t('app.tasks.filters.tag')}
          className="w-56"
        />
        <div className="flex items-center">
          <Select
            value={sortBy}
            aria-label={t('app.tasks.sortBy')}
            onChange={e =>
              TasksStore.setSortBy(e.target.value as 'createdAt' | 'dueDate' | 'priority')
            }
            options={[
              { value: 'createdAt', label: t('app.tasks.sortByCreated') },
              { value: 'dueDate', label: t('app.tasks.sortByDue') },
              { value: 'priority', label: t('app.tasks.sortByPriority') },
            ]}
            className="rounded-r-none"
            fullWidth={false}
          />
          <button
            type="button"
            onClick={() => TasksStore.setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            aria-label={`${t('app.tasks.toggleSortOrder')}: ${
              sortOrder === 'asc' ? t('app.tasks.sortOrderAsc') : t('app.tasks.sortOrderDesc')
            }`}
            title={sortOrder === 'asc' ? t('app.tasks.sortOrderAsc') : t('app.tasks.sortOrderDesc')}
            className="-ml-px inline-flex h-10 w-10 items-center justify-center rounded-r-lg border border-slate-300 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {sortOrder === 'asc' ? (
              <ArrowUpNarrowWide className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ArrowDownWideNarrow className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
});
