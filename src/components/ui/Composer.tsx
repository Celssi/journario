'use client';

import { ArrowUp, type LucideIcon } from 'lucide-react';

import { FormEvent, useId } from 'react';

import {
  prominentFieldIconClass,
  prominentFieldInputClass,
  prominentFieldShellClass,
} from '@/components/ui/fieldStyles';
import { cn } from '@/lib/utils';

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  placeholder: string;
  submitLabel: string;
  busy?: boolean;
  /** Optional decorative icon shown before the input. */
  icon?: LucideIcon;
  className?: string;
}

/** Single-line "type and press Enter" input with an icon submit button inside. */
export function Composer({
  value,
  onChange,
  onSubmit,
  placeholder,
  submitLabel,
  busy = false,
  icon: Icon,
  className,
}: ComposerProps) {
  const inputId = useId();
  return (
    <form onSubmit={onSubmit} className={cn('w-full', className)}>
      <label htmlFor={inputId} className="sr-only">
        {placeholder}
      </label>
      <div className={prominentFieldShellClass}>
        {Icon && <Icon className={prominentFieldIconClass} aria-hidden="true" />}
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={event => onChange(event.target.value)}
          placeholder={placeholder}
          className={prominentFieldInputClass}
        />
        <button
          type="submit"
          disabled={busy || !value.trim()}
          aria-label={submitLabel}
          title={submitLabel}
          className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white transition-colors hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-slate-900 dark:disabled:bg-slate-700 dark:disabled:text-slate-300"
        >
          {busy ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>
    </form>
  );
}
