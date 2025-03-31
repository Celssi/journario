import React from 'react';

import { Priority } from '@/models/task';

interface TaskPriorityBadgeProps {
  priority?: Priority;
  className?: string;
}

export const TaskPriorityBadge: React.FC<TaskPriorityBadgeProps> = ({ priority, className }) => {
  const getPriorityColor = () => {
    switch (priority) {
      case 'high':
        return 'bg-rose-100/50 text-rose-700 dark:bg-rose-200/10 dark:text-rose-200';
      case 'medium':
        return 'bg-amber-100/50 text-amber-700 dark:bg-amber-200/10 dark:text-amber-200';
      case 'low':
        return 'bg-emerald-100/50 text-emerald-700 dark:bg-emerald-200/10 dark:text-emerald-200';
      default:
        return 'bg-gray-100/50 text-gray-700 dark:bg-gray-200/10 dark:text-gray-200';
    }
  };

  return (
    <span
      className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor()} ${className || ''}`}
    >
      {priority || 'None'}
    </span>
  );
};
