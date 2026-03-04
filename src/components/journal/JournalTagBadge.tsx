import React from 'react';

interface JournalTagBadgeProps {
  tag: string;
  index?: number;
  className?: string;
}

export const JournalTagBadge: React.FC<JournalTagBadgeProps> = ({ tag, index = 0, className }) => {
  const colors = [
    'bg-earth-primary/20 dark:bg-earth-primary-dark/10 text-earth-primary dark:text-earth-primary-dark ring-1 ring-earth-primary/30 dark:ring-earth-primary-dark/20',
    'bg-earth-secondary/20 dark:bg-earth-secondary-dark/10 text-earth-secondary dark:text-earth-secondary-dark ring-1 ring-earth-secondary/30 dark:ring-earth-secondary-dark/20',
    'bg-earth-accent/20 dark:bg-earth-accent-dark/10 text-earth-accent-dark dark:text-earth-accent ring-1 ring-earth-accent/30 dark:ring-earth-accent-dark/20',
  ];

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[index % colors.length]} ${className || ''}`}
    >
      {tag}
    </span>
  );
};
