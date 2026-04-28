import React from 'react';

import { DetailPageHeader } from '@/components/ui/DetailPageHeader';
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
    <DetailPageHeader
      backHref={backUrl}
      backLabel={t('app.journal.backToJournal')}
      title={title}
      className={className}
      editHref={showEditButton && entryId ? `/app/journal/${entryId}/edit` : undefined}
      editLabel={showEditButton && entryId ? t('app.journal.edit.button') : undefined}
    />
  );
};
