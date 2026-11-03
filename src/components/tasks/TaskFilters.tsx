import { observer } from 'mobx-react-lite';

import React from 'react';

import { Disclosure } from '@/components/ui/Disclosure';
import { Select } from '@/components/ui/Select';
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
              <Select
                value={selectedTag || ''}
                aria-label={t('app.tasks.filters.tag')}
                onChange={e => TasksStore.setSelectedTag(e.target.value || null)}
                options={[
                  { value: '', label: t('app.tasks.filters.allTags') },
                  ...uniqueTags.map(tag => ({
                    value: tag,
                    label: tag,
                  })),
                ]}
                fullWidth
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

      {/* Desktop filters */}
      <div className="hidden md:flex flex-wrap items-center gap-3">
        <Select
          value={selectedTag || ''}
          aria-label={t('app.tasks.filters.tag')}
          onChange={e => TasksStore.setSelectedTag(e.target.value || null)}
          options={[
            { value: '', label: t('app.tasks.filters.allTags') },
            ...uniqueTags.map(tag => ({
              value: tag,
              label: tag,
            })),
          ]}
          fullWidth={false}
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
          fullWidth={false}
        />

        <Select
          value={sortOrder}
          aria-label={t('app.tasks.sortOrder')}
          onChange={e => TasksStore.setSortOrder(e.target.value as 'asc' | 'desc')}
          options={[
            { value: 'asc', label: t('app.tasks.sortOrderAsc') },
            { value: 'desc', label: t('app.tasks.sortOrderDesc') },
          ]}
          fullWidth={false}
        />
      </div>
    </div>
  );
});
