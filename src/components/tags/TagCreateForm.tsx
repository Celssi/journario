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
        className={`bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-800/10 shadow-sm hover:shadow-md transition-all duration-300 rounded-lg border border-indigo-100/20 dark:border-indigo-700/20 ${className || ''}`}
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-medium text-indigo-700 dark:text-indigo-200">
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
              className="flex-1 bg-white/90 dark:bg-white/5 border-indigo-200/50 dark:border-indigo-200/10 focus:border-indigo-300 dark:focus:border-indigo-300/20 text-indigo-800 dark:text-indigo-200 placeholder-indigo-600/70 dark:placeholder-indigo-300/50 min-w-100"
            />
            <div className="flex gap-2">
              <Button
                onClick={createNewTag}
                disabled={!newTagName.trim()}
                className="bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-200/10 dark:hover:bg-indigo-200/20 text-indigo-700 dark:text-indigo-200 px-6"
              >
                {t('app.tags.create')}
              </Button>
              <Button
                variant="outline"
                onClick={() => TagStore.setIsCreating(false)}
                className="border-indigo-200 hover:border-indigo-300 text-indigo-700 dark:text-indigo-200"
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
