'use client';

import { useTranslation } from '@/hooks/useTranslation';
import { moodEmoji, moodLabel } from '@/lib/moods';

interface MoodChipProps {
  mood?: string | null;
  size?: 'sm' | 'md';
  className?: string;
}

export function MoodChip({ mood, size = 'sm', className = '' }: MoodChipProps) {
  const { t } = useTranslation();
  if (!mood) return null;
  const sizeClass = size === 'md' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-blue-50 font-medium text-blue-800 dark:bg-blue-900/40 dark:text-blue-200 ${sizeClass} ${className}`}
    >
      <span aria-hidden="true" className={size === 'md' ? 'text-base' : 'text-sm'}>
        {moodEmoji(mood)}
      </span>
      {moodLabel(mood, t)}
    </span>
  );
}
