'use client';

import { observer } from 'mobx-react-lite';

import { cn } from '@/lib/utils';
import { TagStore } from '@/stores';
import { TAG_COLOR_STYLES, resolveTagColorId } from '@/utils/tagColors';

const TAG_CHIP_BASE = 'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium';

interface TagChipProps {
  tag: string;
  index?: number;
  className?: string;
}

export const TagChip = observer(function TagChip({ tag, index = 0, className }: TagChipProps) {
  const stored = TagStore.getTagColor(tag);
  const colorId = resolveTagColorId(stored, index);

  return <span className={cn(TAG_CHIP_BASE, TAG_COLOR_STYLES[colorId], className)}>{tag}</span>;
});
