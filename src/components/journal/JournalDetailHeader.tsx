import { ArrowLeft, Edit2 } from 'lucide-react';

import React from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';

interface JournalDetailHeaderProps {
  entryId?: string;
  showEditButton?: boolean;
  title?: string;
  className?: string;
  backUrl?: string;
}

export const JournalDetailHeader: React.FC<JournalDetailHeaderProps> = ({
  entryId,
  showEditButton = false,
  title,
  className,
  backUrl = '/app/journal',
}) => {
  const { t } = useTranslation();

  return (
    <div className={`flex flex-col gap-4 ${className || ''}`}>
      <div className="flex items-center justify-between">
        <Link href={backUrl}>
          <Button
            variant="outline"
            className="border-earth-primary/30 hover:border-earth-primary/50 text-earth-primary dark:text-earth-primary-dark"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('app.journal.backToJournal')}
          </Button>
        </Link>

        {showEditButton && entryId && (
          <Link href={`/app/journal/${entryId}/edit`}>
            <Button
              variant="outline"
              className="border-earth-primary/30 hover:border-earth-primary/50 text-earth-primary dark:text-earth-primary-dark"
            >
              <Edit2 className="h-4 w-4 mr-2" />
              Edit Entry
            </Button>
          </Link>
        )}
      </div>

      {title && (
        <h1 className="text-3xl font-bold text-earth-primary dark:text-earth-primary-dark">
          {title}
        </h1>
      )}
    </div>
  );
};
