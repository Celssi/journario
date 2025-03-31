import { ArrowLeft, Edit2 } from 'lucide-react';

import React from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';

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
  return (
    <div className={`flex items-center justify-between ${className || ''}`}>
      <div className="flex items-center">
        <Link href="/app/tasks">
          <Button
            variant="outline"
            className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tasks
          </Button>
        </Link>

        {title && (
          <h1 className="ml-4 text-3xl font-bold bg-gradient-to-r from-teal-400 to-amber-400 dark:from-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
            {title}
          </h1>
        )}
      </div>

      {showEditButton && taskId && (
        <Link href={`/app/tasks/${taskId}/edit`}>
          <Button
            variant="outline"
            className="border-teal-200 hover:border-teal-300 text-teal-700 dark:text-teal-200"
          >
            <Edit2 className="h-4 w-4 mr-2" />
            Edit Task
          </Button>
        </Link>
      )}
    </div>
  );
};
