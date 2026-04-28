import { observer } from 'mobx-react-lite';

import React, { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { showSuccess } from '@/lib/toast';
import { cn } from '@/lib/utils';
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
      showSuccess(t('app.tags.toasts.created', { name: newTagName }));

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
        className={cn(
          'rounded-lg border-slate-200 dark:border-slate-700',
          'shadow-[0_1px_2px_-1px_rgb(15_23_42_/_0.07),0_1px_3px_0_rgb(15_23_42_/_0.05)]',
          'dark:shadow-[0_1px_2px_-1px_rgb(0_0_0_/_0.28),0_1px_3px_0_rgb(0_0_0_/_0.22)]',
          'hover:shadow-[0_4px_6px_-2px_rgb(15_23_42_/_0.08),0_2px_4px_-2px_rgb(15_23_42_/_0.05)]',
          'dark:hover:shadow-[0_4px_6px_-2px_rgb(0_0_0_/_0.35),0_2px_4px_-2px_rgb(0_0_0_/_0.25)]',
          'transition-shadow duration-300',
          className
        )}
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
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
              className="flex-1 w-full h-12"
            />
            <div className="flex gap-2">
              <Button onClick={createNewTag} disabled={!newTagName.trim()} className="px-6">
                {t('app.tags.create')}
              </Button>
              <Button variant="outline" onClick={() => TagStore.setIsCreating(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
});
