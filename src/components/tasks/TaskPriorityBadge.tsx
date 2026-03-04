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
        return 'bg-earth-secondary/30 text-earth-secondary-dark dark:bg-earth-secondary-dark/30 dark:text-earth-secondary';
      case 'medium':
        return 'bg-earth-accent/30 text-earth-accent-dark dark:bg-earth-accent-dark/30 dark:text-earth-accent';
      case 'low':
        return 'bg-earth-surface dark:bg-earth-surface-dark text-gray-700 dark:text-gray-300';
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
