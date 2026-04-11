import React from 'react';

import { tagChipClassName } from '@/components/ui/tagChipStyles';
import { cn } from '@/lib/utils';

interface JournalTagBadgeProps {
  tag: string;
  index?: number;
  className?: string;
}

export const JournalTagBadge: React.FC<JournalTagBadgeProps> = ({ tag, index = 0, className }) => {
  return <span className={cn(tagChipClassName(index), className)}>{tag}</span>;
};
