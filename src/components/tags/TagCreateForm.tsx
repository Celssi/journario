import { observer } from 'mobx-react-lite';

import React, { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { showSuccess } from '@/lib/toast';
import { TagStore } from '@/stores';

interface TagCreateFormProps {
  className?: string;
}

export const TagCreateForm: React.FC<TagCreateFormProps> = observer(({ className }) => {
  const { t } = useTranslation();
  const [newTagName, setNewTagName] = useState('');
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const createNewTag = async () => {
    const result = await TagStore.createTag(newTagName);

    if (result === 'limit-reached') {
      setShowLimitDialog(true);
      return;
    }

    if (result) {
      // Show success notification
      showSuccess(`Tag "${newTagName}" created successfully!`);

      setNewTagName('');
      TagStore.setIsCreating(false);
    }
  };

  if (!TagStore.isCreating) return null;

  return (
    <>
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="tag"
      />
      <Card
        className={`bg-earth-surface dark:bg-earth-surface-dark shadow-sm hover:shadow-md transition-all duration-300 rounded-lg border-earth-accent/40 dark:border-earth-accent-dark/40 ${className || ''}`}
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-medium text-earth-primary dark:text-earth-primary-dark">
            {t('app.tags.newTag')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              type="text"
              placeholder={t('app.tags.newTagPlaceholder')}
              value={newTagName}
              onChange={e => setNewTagName(e.target.value)}
              className="flex-1 bg-white/90 dark:bg-gray-800/90 text-gray-800 dark:text-gray-200 placeholder-gray-600/70 dark:placeholder:text-gray-300 min-w-100"
            />
            <div className="flex gap-2">
              <Button onClick={createNewTag} disabled={!newTagName.trim()} className="px-6">
                {t('app.tags.create')}
              </Button>
              <Button
                variant="outline"
                onClick={() => TagStore.setIsCreating(false)}
                className="border-earth-primary hover:border-earth-primary/80 text-earth-primary dark:border-earth-primary-dark dark:text-earth-primary-dark"
              >
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
});
