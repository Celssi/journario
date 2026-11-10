'use client';

import { Search } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { AppPage } from '@/components/layout/AppPage';
import { TagCard } from '@/components/tags/TagCard';
import { TagCreateForm } from '@/components/tags/TagCreateForm';
import { TagHeader } from '@/components/tags/TagHeader';
import { TagMergeDialog } from '@/components/tags/TagMergeDialog';
import { PageSkeleton } from '@/components/ui/AppShellSkeleton';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { SearchEmptyState } from '@/components/ui/SearchEmptyState';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { auth } from '@/lib/firebase';
import { ErrorStore, TagStore, UserStore } from '@/stores';
import { hasReachedTagLimit } from '@/utils/subscriptionLimits';

export default observer(function TagsPage() {
  const [user] = useAuthState(auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showMergeDialog, setShowMergeDialog] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (user) {
      TagStore.fetchTags();
    }
  }, [user]);

  // Add the error to ErrorStore if it exists
  useEffect(() => {
    if (TagStore.error) {
      ErrorStore.addError(TagStore.error, 'TagsPage', 'error');
    }
  }, []);

  const filteredTags = TagStore.getFilteredTags(searchQuery);
  // Most-used first, then alphabetical.
  const sortedTags = [...filteredTags].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
  const selectedTagSet = new Set(selectedTags);

  const handleCreateTagClick = () => {
    if (hasReachedTagLimit(TagStore.tags.length, UserStore.currentUser?.isPremium)) {
      setShowLimitDialog(true);
    } else {
      TagStore.setIsCreating(true);
    }
  };

  if (TagStore.loading) {
    return <PageSkeleton variant="list" />;
  }

  return (
    <AppPage>
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="tag"
      />
      <TagMergeDialog
        isOpen={showMergeDialog}
        selectedNames={selectedTags}
        onClose={() => setShowMergeDialog(false)}
        onMerged={() => setSelectedTags([])}
      />
      <TagHeader onCreateTag={handleCreateTagClick} />

      <div className="space-y-6 mt-4">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder={t('app.tags.search.placeholder')}
              aria-label={t('app.tags.search.placeholder')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-20"
              fullWidth
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {t('app.tags.count', { count: filteredTags.length })}
            </span>
          </div>
          {selectedTags.length > 0 && (
            <div
              role="region"
              aria-label={t('app.tags.merge.selected', { count: selectedTags.length })}
              className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-sm dark:border-blue-400/20 dark:bg-blue-400/10"
            >
              <span className="font-medium text-blue-900 dark:text-blue-100">
                {t('app.tags.merge.selected', { count: selectedTags.length })}
              </span>
              <span className="text-blue-800/70 dark:text-blue-200/70">
                {selectedTags.length < 2 ? t('app.tags.merge.needTwo') : ''}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <Button variant="text" size="sm" onClick={() => setSelectedTags([])}>
                  {t('app.tags.merge.clear')}
                </Button>
                {selectedTags.length >= 2 && (
                  <Button variant="primary" size="sm" onClick={() => setShowMergeDialog(true)}>
                    {t('app.tags.merge.action')}
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        <TagCreateForm />

        {filteredTags.length === 0 ? (
          searchQuery.trim() && TagStore.tags.length > 0 ? (
            <SearchEmptyState query={searchQuery} onClearSearch={() => setSearchQuery('')} />
          ) : (
            <EmptyState message={t('app.tags.empty')} />
          )
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {sortedTags.map(tag => (
              <TagCard
                key={tag.name}
                tag={tag}
                selected={selectedTagSet.has(tag.name)}
                onToggleSelected={() =>
                  setSelectedTags(current => {
                    const next = new Set(current);
                    if (next.has(tag.name)) {
                      next.delete(tag.name);
                    } else {
                      next.add(tag.name);
                    }
                    return [...next];
                  })
                }
              />
            ))}
          </ul>
        )}
      </div>
    </AppPage>
  );
});
