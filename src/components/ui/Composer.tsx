'use client';

import { ArrowUp } from 'lucide-react';

import { FormEvent, useId } from 'react';

import { cn } from '@/lib/utils';

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  placeholder: string;
  submitLabel: string;
  busy?: boolean;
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
  className,
}: ComposerProps) {
  const inputId = useId();
  return (
    <form onSubmit={onSubmit} className={cn('w-full', className)}>
      <label htmlFor={inputId} className="sr-only">
        {placeholder}
      </label>
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-4 pr-1.5 shadow-sm transition-[border-color,box-shadow] focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/15 dark:border-slate-700/80 dark:bg-slate-900/60">
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={event => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={busy || !value.trim()}
          aria-label={submitLabel}
          title={submitLabel}
          className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white transition-colors hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:bg-blue-500 dark:text-slate-950 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-slate-900 dark:disabled:bg-slate-800 dark:disabled:text-slate-600"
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
