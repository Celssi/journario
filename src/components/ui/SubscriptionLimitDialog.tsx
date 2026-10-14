'use client';

import { AlertCircle, Sparkles } from 'lucide-react';
import { observer } from 'mobx-react-lite';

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

    const handleOpenChange = (open: boolean) => {
      if (!open) {
        onClose();
      }
    };

    const getTitle = () => {
      switch (limitType) {
        case 'journal':
          return t('common.subscription.limits.journalTitle');
        case 'task':
          return t('common.subscription.limits.taskTitle');
        case 'tag':
          return t('common.subscription.limits.tagTitle');
        default:
          return t('common.subscription.limits.defaultTitle');
      }
    };

    const getMessage = () => {
      switch (limitType) {
        case 'journal':
          return t('common.subscription.limits.journalMessage', {
            count: FREE_TIER_LIMITS.JOURNAL_ENTRIES,
          });
        case 'task':
          return t('common.subscription.limits.taskMessage', {
            count: FREE_TIER_LIMITS.TASK_ITEMS,
          });
        case 'tag':
          return t('common.subscription.limits.tagMessage', { count: FREE_TIER_LIMITS.TAGS });
        default:
          return t('common.subscription.limits.defaultMessage');
      }
    };

    const goToPricing = () => {
      router.replace('/pricing');
      onClose();
    };

    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md bg-gradient-to-br from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-700 border-0 shadow-xl">
          <DialogHeader className="pb-2">
            <DialogTitle className="flex items-center gap-3 text-xl">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900">
                <AlertCircle className="h-6 w-6 text-amber-500 dark:text-amber-400" />
              </div>
              <span className="text-amber-600 dark:text-amber-400 font-bold">{getTitle()}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="py-5 border-t border-b border-slate-200 dark:border-slate-700">
            <p className="text-slate-700 dark:text-slate-300 text-base leading-relaxed">
              {getMessage()}
            </p>
            <div className="mt-4 bg-blue-200/60 dark:bg-blue-900/50 p-4 rounded-lg">
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-medium">
                <Sparkles className="h-5 w-5" />
                <span>{t('common.subscription.limits.benefitsTitle')}</span>
              </div>
              <ul className="mt-2 space-y-1 text-sm text-blue-600 dark:text-blue-300">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  {limitType === 'task'
                    ? t('common.subscription.limits.unlimitedTasks')
                    : limitType === 'journal'
                      ? t('common.subscription.limits.unlimitedJournal')
                      : t('common.subscription.limits.unlimitedTags')}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  {t('common.subscription.limits.analytics')}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  {t('common.subscription.limits.bundle')}
                </li>
              </ul>
            </div>
          </div>
          <DialogFooter className="pt-4 sm:justify-between">
            <Button
              variant="outline"
              onClick={onClose}
              className="text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              {t('common.subscription.limits.laterButton')}
            </Button>
            <Button
              onClick={goToPricing}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 dark:from-amber-500 dark:to-orange-500 dark:hover:from-amber-600 dark:hover:to-orange-600 text-white py-2 px-6 shadow-lg"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              {t('common.subscription.limits.upgradeButton')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
);

export default SubscriptionLimitDialog;
