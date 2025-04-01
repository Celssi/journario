'use client';

import { AlertCircle, Sparkles } from 'lucide-react';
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

    const goToPricing = () => {
      router.push('/pricing');
      handleClose();
    };

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 border-0 shadow-xl">
          <DialogHeader className="pb-2">
            <DialogTitle className="flex items-center gap-3 text-xl">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900">
                <AlertCircle className="h-6 w-6 text-amber-500 dark:text-amber-400" />
              </div>
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 dark:from-amber-400 dark:to-orange-400 bg-clip-text text-transparent font-bold">
                {getTitle()}
              </span>
            </DialogTitle>
          </DialogHeader>
          <div className="py-5 border-t border-b border-slate-200 dark:border-slate-700">
            <p className="text-slate-700 dark:text-slate-300 text-base leading-relaxed">
              {getMessage()}
            </p>
            <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-medium">
                <Sparkles className="h-5 w-5" />
                <span>Premium Benefits</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm text-blue-600 dark:text-blue-300">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  Unlimited{' '}
                  {limitType === 'task'
                    ? 'tasks'
                    : limitType === 'journal'
                      ? 'journal entries'
                      : 'tags'}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  Advanced analytics
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  Priority support
                </li>
              </ul>
            </div>
          </div>
          <DialogFooter className="pt-4 sm:justify-between">
            <Button
              variant="outline"
              onClick={handleClose}
              className="text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              {t('subscription.limits.laterButton', 'Maybe Later')}
            </Button>
            <Button
              onClick={goToPricing}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 dark:from-amber-500 dark:to-orange-500 dark:hover:from-amber-600 dark:hover:to-orange-600 text-white py-2 px-6 shadow-lg"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              {t('subscription.limits.upgradeButton', 'Upgrade to Premium')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
);

export default SubscriptionLimitDialog;
