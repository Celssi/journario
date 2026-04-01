import React from 'react';

import { useTranslation } from '@/hooks/useTranslation';
import { Priority } from '@/models/task';

interface TaskPriorityBadgeProps {
  priority?: Priority;
  className?: string;
}

export const TaskPriorityBadge: React.FC<TaskPriorityBadgeProps> = ({ priority, className }) => {
  const { t } = useTranslation();

  if (!priority) {
    return null;
  }

  const getPriorityColor = () => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-medium';
      case 'medium':
        return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium';
      case 'low':
        return 'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 font-medium';
      default:
        return 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-medium';
    }
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor()} ${className || ''}`}>
      {t(`app.tasks.form.priority.${priority}`)}
    </span>
  );
};
