import React from 'react';

interface JournalTagBadgeProps {
  tag: string;
  index?: number;
  className?: string;
}

export const JournalTagBadge: React.FC<JournalTagBadgeProps> = ({ tag, index = 0, className }) => {
  const colors = [
    'bg-blueGray-light/30 dark:bg-blueGray-dark/10 text-blueGray-dark dark:text-blueGray-light ring-1 ring-blueGray-light/50 dark:ring-blueGray-dark/20',
    'bg-skyBlue-light/30 dark:bg-skyBlue-dark/10 text-skyBlue-dark dark:text-skyBlue-light ring-1 ring-skyBlue-light/50 dark:ring-skyBlue-dark/20',
    'bg-mintGreen-light/30 dark:bg-mintGreen-dark/10 text-mintGreen-dark dark:text-mintGreen-light ring-1 ring-mintGreen-light/50 dark:ring-mintGreen-dark/20',
    'bg-creamYellow-light/30 dark:bg-creamYellow-dark/10 text-creamYellow-dark dark:text-creamYellow-light ring-1 ring-creamYellow-light/50 dark:ring-creamYellow-dark/20',
  ];

  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[index % colors.length]} ${className || ''}`}
    >
      {tag}
    </span>
  );
};
