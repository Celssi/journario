'use client';

import { observer } from 'mobx-react-lite';

import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Select } from '@/components/ui/Select';
import { useTranslation } from '@/hooks/useTranslation';
import { TagStore } from '@/stores';

interface TagMergeDialogProps {
  isOpen: boolean;
  selectedNames: string[];
  onClose: () => void;
  onMerged?: () => void;
}

export const TagMergeDialog = observer(function TagMergeDialog({
  isOpen,
  selectedNames,
  onClose,
  onMerged,
}: TagMergeDialogProps) {
  const { t } = useTranslation();
  const [keepName, setKeepName] = useState(selectedNames[0] || '');

  const handleOpenChange = (open: boolean) => {
    if (!open) onClose();
  };

  const handleMerge = async () => {
    const target = keepName || selectedNames[0];
    const sources = selectedNames.filter(name => name !== target);
    const ok = await TagStore.mergeTags(sources, target);
    if (ok) {
      onMerged?.();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('app.tags.merge.title')}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t('app.tags.merge.description')}
        </p>
        <Select
          label={t('app.tags.merge.keep')}
          value={keepName || selectedNames[0] || ''}
          onChange={event => setKeepName(event.target.value)}
          options={selectedNames.map(name => ({ value: name, label: name }))}
          fullWidth
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleMerge} disabled={TagStore.isCreating || selectedNames.length < 2}>
            {t('app.tags.merge.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
