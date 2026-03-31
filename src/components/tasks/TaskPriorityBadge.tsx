import React from 'react';

import { Priority } from '@/models/task';
import { useTranslation } from '@/hooks/useTranslation';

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
        return 'bg-earth-secondary/45 dark:bg-earth-secondary-dark/40 text-earth-secondary-dark dark:text-earth-secondary ring-1 ring-earth-secondary/50 dark:ring-earth-secondary-dark/45 font-semibold';
      case 'medium':
        return 'bg-earth-accent/50 dark:bg-earth-accent-dark/40 text-gray-800 dark:text-earth-accent ring-1 ring-amber-700/40 dark:ring-earth-accent-dark/45 font-semibold';
      case 'low':
        return 'bg-earth-primary/35 dark:bg-earth-primary-dark/30 text-earth-primary dark:text-earth-primary-dark ring-1 ring-earth-primary/40 dark:ring-earth-primary-dark/35 font-semibold';
      default:
        return 'bg-gray-300/60 dark:bg-gray-600/40 text-gray-800 dark:text-gray-200 ring-1 ring-gray-400/40 dark:ring-gray-500/35 font-semibold';
    }
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor()} ${className || ''}`}>
      {t(`app.tasks.form.priority.${priority}`)}
    </span>
  );
};
