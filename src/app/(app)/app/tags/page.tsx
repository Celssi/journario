'use client';

import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { TagCard } from '@/components/tags/TagCard';
import { TagCreateForm } from '@/components/tags/TagCreateForm';
import { TagHeader } from '@/components/tags/TagHeader';
import { TagMergeDialog } from '@/components/tags/TagMergeDialog';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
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
  const selectedTagSet = new Set(selectedTags);

  const handleCreateTagClick = () => {
    if (hasReachedTagLimit(TagStore.tags.length, UserStore.currentUser?.isPremium)) {
      setShowLimitDialog(true);
    } else {
      TagStore.setIsCreating(true);
    }
  };

  if (TagStore.loading) {
    return (
      <div className="min-h-[60vh]">
        <LoadingSpinner size="md" color="earth" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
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
        <div className="flex flex-col md:flex-row gap-4 md:items-center">
          <div className="flex-1 max-w-md">
            <Input
              type="text"
              placeholder={t('app.tags.search.placeholder')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white/80 dark:bg-gray-800/90"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Button
              variant="outline"
              disabled={selectedTags.length < 2}
              onClick={() => setShowMergeDialog(true)}
            >
              {t('app.tags.merge.action')}
              {selectedTags.length > 0
                ? ` · ${t('app.tags.merge.selected', { count: selectedTags.length })}`
                : ''}
            </Button>
            {selectedTags.length < 2 && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('app.tags.merge.needTwo')}
              </p>
            )}
          </div>
        </div>

        <TagCreateForm />

        {filteredTags.length === 0 ? (
          <EmptyState message={t('app.tags.search.noResults')} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTags.map(tag => (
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
          </div>
        )}
      </div>
    </div>
  );
});
