import React from 'react';

import { DetailPageHeader } from '@/components/ui/DetailPageHeader';
import { useTranslation } from '@/hooks/useTranslation';

interface TaskDetailHeaderProps {
  taskId?: string;
  showEditButton?: boolean;
  title?: string;
  className?: string;
}

export const TaskDetailHeader: React.FC<TaskDetailHeaderProps> = ({
  taskId,
  showEditButton = false,
  title,
  className,
}) => {
  const { t } = useTranslation();

  return (
    <DetailPageHeader
      backHref="/app/tasks"
      backLabel={t('app.tasks.backToTasks')}
      title={title}
      className={className}
      editHref={showEditButton && taskId ? `/app/tasks/${taskId}/edit` : undefined}
      editLabel={showEditButton && taskId ? t('app.tasks.editTask') : undefined}
    />
  );
};
