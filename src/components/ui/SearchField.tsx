'use client';

import { Search } from 'lucide-react';

import { ReactNode } from 'react';

import {
  prominentFieldIconClass,
  prominentFieldInputClass,
  prominentFieldShellClass,
} from '@/components/ui/fieldStyles';
import { cn } from '@/lib/utils';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel?: string;
  /** Optional content shown at the right end of the field (e.g. a result count). */
  trailing?: ReactNode;
  className?: string;
}

/** Page-level search input that shares its look with the quick-add Composer. */
export function SearchField({
  value,
  onChange,
  placeholder,
  ariaLabel,
  trailing,
  className,
}: SearchFieldProps) {
  return (
    <div className={cn(prominentFieldShellClass, 'pr-4', className)}>
      <Search className={prominentFieldIconClass} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        className={prominentFieldInputClass}
      />
      {trailing && (
        <span className="pointer-events-none flex-shrink-0 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {trailing}
        </span>
      )}
    </div>
  );
}
