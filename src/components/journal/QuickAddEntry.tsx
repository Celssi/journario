'use client';

import { observer } from 'mobx-react-lite';

import { FormEvent, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import SubscriptionLimitDialog from '@/components/ui/SubscriptionLimitDialog';
import { useTranslation } from '@/hooks/useTranslation';
import { JournalStore } from '@/stores';

interface QuickAddEntryProps {
  className?: string;
  onCreated?: () => void;
}

export const QuickAddEntry = observer(function QuickAddEntry({
  className,
  onCreated,
}: QuickAddEntryProps) {
  const { t } = useTranslation();
  const [content, setContent] = useState('');
  const [adding, setAdding] = useState(false);
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!content.trim()) return;

    try {
      setAdding(true);
      const result = await JournalStore.addEntry('', content.trim(), '', '');
      if (result === 'limit-reached') {
        setShowLimitDialog(true);
        return;
      }
      if (result) {
        setContent('');
        onCreated?.();
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <>
      <SubscriptionLimitDialog
        isOpen={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        limitType="journal"
      />
      <form onSubmit={handleSubmit} className={className}>
        <div className="flex w-full max-w-2xl items-center gap-2">
          <Input
            type="text"
            value={content}
            onChange={event => setContent(event.target.value)}
            placeholder={t('app.dashboard.quickAdd.entryPlaceholder')}
            aria-label={t('app.dashboard.quickAdd.entryPlaceholder')}
            fullWidth
          />
          <Button type="submit" disabled={adding || !content.trim()} className="flex-shrink-0">
            {t('app.dashboard.quickAdd.addEntry')}
          </Button>
        </div>
      </form>
    </>
  );
});
