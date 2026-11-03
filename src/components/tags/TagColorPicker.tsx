'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';
import {
  TAG_COLOR_IDS,
  TAG_COLOR_SWATCHES,
  type TagColorId,
  resolveTagColorId,
} from '@/utils/tagColors';

interface TagColorPickerProps {
  value?: string | null;
  /** Tag name, used for the same fallback colour TagChip derives. */
  tagName: string;
  onChange: (color: TagColorId) => void;
  disabled?: boolean;
}

export function TagColorPicker({ value, tagName, onChange, disabled }: TagColorPickerProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const current = (TAG_COLOR_IDS as readonly string[]).includes(value ?? '')
    ? (value as TagColorId)
    : null;
  // Unset tags render with the same default colour TagChip uses.
  const shown = current ?? resolveTagColorId(value, tagName);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={t('app.tags.colorFor', {
          color: t(`app.tags.colors.${shown}`),
        })}
        onClick={() => setOpen(prev => !prev)}
        className="group flex h-11 w-11 items-center justify-center rounded-full hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 dark:hover:bg-slate-800"
      >
        <span
          aria-hidden
          className={cn(
            'h-4 w-4 rounded-full ring-2 ring-white/70 ring-offset-0 transition-transform group-hover:scale-110 dark:ring-slate-900/60',
            TAG_COLOR_SWATCHES[shown]
          )}
        />
      </button>
      {open && (
        <fieldset
          id={panelId}
          className="absolute left-0 top-full z-20 mt-1 grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          <legend className="sr-only">{t('app.tags.color')}</legend>
          {TAG_COLOR_IDS.map(color => (
            <button
              key={color}
              type="button"
              aria-label={t(`app.tags.colors.${color}`)}
              aria-pressed={current === color}
              onClick={() => {
                onChange(color);
                setOpen(false);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <span
                aria-hidden
                className={cn(
                  'h-6 w-6 rounded-full border-2',
                  TAG_COLOR_SWATCHES[color],
                  current === color ? 'border-slate-900 dark:border-white' : 'border-transparent'
                )}
              />
            </button>
          ))}
        </fieldset>
      )}
    </div>
  );
}
