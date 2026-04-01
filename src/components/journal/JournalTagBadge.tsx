import React from 'react';

interface JournalTagBadgeProps {
  tag: string;
  index?: number;
  className?: string;
}

export const JournalTagBadge: React.FC<JournalTagBadgeProps> = ({ tag, index = 0, className }) => {
  const colors = [
    'bg-blue-600/15 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400',
    'bg-violet-600/15 dark:bg-violet-400/20 text-violet-600 dark:text-violet-400',
    'bg-amber-500/20 dark:bg-amber-400/20 text-amber-600 dark:text-amber-400',
  ];

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[index % colors.length]} ${className || ''}`}
    >
      {tag}
    </span>
  );
};
