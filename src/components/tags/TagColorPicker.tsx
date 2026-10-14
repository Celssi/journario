'use client';

import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';
import { TAG_COLOR_IDS, TAG_COLOR_SWATCHES, type TagColorId } from '@/utils/tagColors';

interface TagColorPickerProps {
  value?: string | null;
  onChange: (color: TagColorId) => void;
  disabled?: boolean;
}

export function TagColorPicker({ value, onChange, disabled }: TagColorPickerProps) {
  const { t } = useTranslation();

  return (
    <fieldset className="flex flex-wrap items-center gap-1.5" disabled={disabled}>
      <legend className="sr-only">{t('app.tags.color')}</legend>
      {TAG_COLOR_IDS.map(color => (
        <button
          key={color}
          type="button"
          aria-label={color}
          aria-pressed={value === color}
          disabled={disabled}
          onClick={() => onChange(color)}
          className={cn(
            'h-6 w-6 rounded-full border-2 transition-transform',
            TAG_COLOR_SWATCHES[color],
            value === color
              ? 'scale-110 border-slate-900 dark:border-white'
              : 'border-transparent hover:scale-105'
          )}
        />
      ))}
    </fieldset>
  );
}
