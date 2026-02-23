import { CheckSquare } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import React from 'react';

import { Button } from '@/components/ui/Button';
import { Disclosure } from '@/components/ui/Disclosure';
import { Select } from '@/components/ui/Select';
import { useTranslation } from '@/hooks/useTranslation';
import { TasksStore } from '@/stores';

interface TaskFiltersProps {
  className?: string;
}

export const TaskFilters: React.FC<TaskFiltersProps> = observer(({ className }) => {
  const { t } = useTranslation();
  const { showCompleted, sortBy, sortOrder, uniqueTags, selectedTag } = TasksStore;

  return (
    <div className={className}>
      {/* Mobile filters */}
      <div className="md:hidden">
        <Disclosure title={t('app.tasks.filters.title')} defaultOpen={false}>
          <div className="space-y-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => TasksStore.setShowCompleted(!showCompleted)}
              className={`flex items-center gap-2 transition-colors bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200 w-full justify-center`}
            >
              <CheckSquare className="h-4 w-4" />
              {showCompleted ? t('app.tasks.hideCompleted') : t('app.tasks.showCompleted')}
            </Button>

            <div className="space-y-4">
              <Select
                value={selectedTag || ''}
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
      <div className="hidden md:block">
        <div className="flex flex-col gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => TasksStore.setShowCompleted(!showCompleted)}
            className={`flex items-center gap-2 transition-colors bg-white/90 dark:bg-white/5 border-gray-300 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-white/10 text-gray-800 dark:text-gray-200 w-full sm:w-fit justify-center sm:justify-start`}
          >
            <CheckSquare className="h-4 w-4" />
            {showCompleted ? t('app.tasks.hideCompleted') : t('app.tasks.showCompleted')}
          </Button>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="space-y-2">
              <Select
                value={selectedTag || ''}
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
            </div>

            <div className="space-y-2">
              <Select
                value={sortBy}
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
            </div>

            <div className="space-y-2">
              <Select
                value={sortOrder}
                onChange={e => TasksStore.setSortOrder(e.target.value as 'asc' | 'desc')}
                options={[
                  { value: 'asc', label: t('app.tasks.sortOrderAsc') },
                  { value: 'desc', label: t('app.tasks.sortOrderDesc') },
                ]}
                fullWidth={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
