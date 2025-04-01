'use client';

import { AlertCircle } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { useTranslation } from '@/hooks/useTranslation';
import { FREE_TIER_LIMITS } from '@/utils/subscriptionLimits';

interface SubscriptionLimitDialogProps {
  isOpen: boolean;
  onClose: () => void;
  limitType: 'journal' | 'task' | 'tag';
}

const SubscriptionLimitDialog = observer(
  ({ isOpen, onClose, limitType }: SubscriptionLimitDialogProps) => {
    const router = useRouter();
    const { t } = useTranslation();
    const [open, setOpen] = useState(isOpen);

    useEffect(() => {
      setOpen(isOpen);
    }, [isOpen]);

    const handleClose = () => {
      setOpen(false);
      onClose();
    };

    const getTitle = () => {
      switch (limitType) {
        case 'journal':
          return t('subscription.limits.journalTitle', 'Free Journal Limit Reached');
        case 'task':
          return t('subscription.limits.taskTitle', 'Free Task Limit Reached');
        case 'tag':
          return t('subscription.limits.tagTitle', 'Free Tag Limit Reached');
        default:
          return t('subscription.limits.defaultTitle', 'Free Tier Limit Reached');
      }
    };

    const getMessage = () => {
      switch (limitType) {
        case 'journal':
          return t(
            'subscription.limits.journalMessage',
            `You've reached the limit of ${FREE_TIER_LIMITS.JOURNAL_ENTRIES} journal entries for the free tier. Upgrade to premium to create unlimited journal entries.`
          );
        case 'task':
          return t(
            'subscription.limits.taskMessage',
            `You've reached the limit of ${FREE_TIER_LIMITS.TASK_ITEMS} tasks for the free tier. Upgrade to premium to create unlimited tasks.`
          );
        case 'tag':
          return t(
            'subscription.limits.tagMessage',
            `You've reached the limit of ${FREE_TIER_LIMITS.TAGS} tags for the free tier. Upgrade to premium to create unlimited tags.`
          );
        default:
          return t(
            'subscription.limits.defaultMessage',
            "You've reached the free tier limit. Upgrade to premium for unlimited access."
          );
      }
    };

    const goToProfile = () => {
      router.push('/profile');
      handleClose();
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-amber-500" />
              {getTitle()}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">{getMessage()}</p>
          </div>
          <DialogFooter className="sm:justify-between">
            <Button variant="outline" onClick={handleClose}>
              {t('subscription.limits.laterButton', 'Maybe Later')}
            </Button>
            <Button variant="primary" onClick={goToProfile}>
              {t('subscription.limits.upgradeButton', 'Upgrade to Premium')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
);

export default SubscriptionLimitDialog;
