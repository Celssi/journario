import { ArrowLeft, Edit2 } from 'lucide-react';

import React from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';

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
  return (
    <div className={`flex items-center justify-between ${className || ''}`}>
      <div className="flex items-center">
        <Link href={backUrl}>
          <Button
            variant="outline"
            className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Journal
          </Button>
        </Link>

        {title && (
          <h1 className="ml-4 text-3xl font-bold bg-gradient-to-r from-rose-400 to-teal-400 dark:from-rose-300 dark:to-teal-300 bg-clip-text text-transparent">
            {title}
          </h1>
        )}
      </div>

      {showEditButton && entryId && (
        <Link href={`/app/journal/${entryId}/edit`}>
          <Button
            variant="outline"
            className="border-rose-200 hover:border-rose-300 text-rose-700 dark:text-rose-200"
          >
            <Edit2 className="h-4 w-4 mr-2" />
            Edit Entry
          </Button>
        </Link>
      )}
    </div>
  );
};
