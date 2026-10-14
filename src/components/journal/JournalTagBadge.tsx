import React from 'react';

import { TagChip } from '@/components/ui/TagChip';

interface JournalTagBadgeProps {
  tag: string;
  index?: number;
  className?: string;
}

export const JournalTagBadge: React.FC<JournalTagBadgeProps> = ({ tag, index = 0, className }) => {
  return <TagChip tag={tag} index={index} className={className} />;
};
