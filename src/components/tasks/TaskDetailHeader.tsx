import { ArrowLeft, Edit2 } from 'lucide-react';

import React from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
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
    <div className={`flex flex-col gap-4 ${className || ''}`}>
      <div className="flex items-center justify-between">
        <Link href="/app/tasks">
          <Button variant="outline" className="">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('app.tasks.backToTasks')}
          </Button>
        </Link>

        {showEditButton && taskId && (
          <Link href={`/app/tasks/${taskId}/edit`}>
            <Button variant="outline" className="">
              <Edit2 className="h-4 w-4 mr-2" />
              {t('app.tasks.editTask')}
            </Button>
          </Link>
        )}
      </div>

      {title && <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>}
    </div>
  );
};
