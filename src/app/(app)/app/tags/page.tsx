'use client';

import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';

import { TagCard } from '@/components/tags/TagCard';
import { TagCreateForm } from '@/components/tags/TagCreateForm';
import { TagHeader } from '@/components/tags/TagHeader';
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
        <LoadingSpinner size="md" color="indigo" />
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
      <TagHeader onCreateTag={handleCreateTagClick} />

      <div className="space-y-6 mt-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 max-w-md">
            <Input
              type="text"
              placeholder={t('app.tags.search.placeholder')}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white/80 dark:bg-white/10 border-teal-200/50 dark:border-teal-200/10 focus:border-teal-300 dark:focus:border-teal-300/20"
            />
          </div>
        </div>

        <TagCreateForm />

        {filteredTags.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">{t('app.tags.search.noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTags.map(tag => (
              <TagCard key={tag.name} tag={tag} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
