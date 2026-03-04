import React from 'react';

interface JournalTagBadgeProps {
  tag: string;
  index?: number;
  className?: string;
}

export const JournalTagBadge: React.FC<JournalTagBadgeProps> = ({ tag, index = 0, className }) => {
  const colors = [
    'bg-earth-primary/40 dark:bg-earth-primary-dark/35 text-earth-primary dark:text-earth-primary-dark ring-1 ring-earth-primary/50 dark:ring-earth-primary-dark/45 font-semibold',
    'bg-earth-secondary/40 dark:bg-earth-secondary-dark/35 text-earth-secondary dark:text-earth-secondary-dark ring-1 ring-earth-secondary/50 dark:ring-earth-secondary-dark/45 font-semibold',
    'bg-earth-accent/40 dark:bg-earth-accent-dark/35 text-earth-accent-dark dark:text-earth-accent ring-1 ring-earth-accent/50 dark:ring-earth-accent-dark/45 font-semibold',
  ];

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[index % colors.length]} ${className || ''}`}
    >
      {tag}
    </span>
  );
};
