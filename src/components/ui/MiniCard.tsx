import { ReactNode } from 'react';

import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface MiniCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  /** Shown beside the main value (e.g. mood emoji) without breaking number scale */
  valueExtra?: ReactNode;
  /** Small secondary line under the value */
  hint?: ReactNode;
  className?: string;
}

/**
 * Stat tile: icon chip + label, big value, one-line hint. Every tile reserves the same
 * label and hint height so values line up across a row.
 */
export function MiniCard({ title, value, icon, valueExtra, hint, className }: MiniCardProps) {
  return (
    <Card
      className={cn(
        'relative h-full overflow-hidden transition-shadow duration-200 hover:shadow-md',
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-blue-500/10 blur-2xl dark:bg-blue-400/10"
      />
      <div className="relative flex h-full flex-col">
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm shadow-blue-900/20 dark:from-blue-400 dark:to-blue-600 dark:text-slate-950 [&>svg]:h-5 [&>svg]:w-5">
            {icon}
          </div>
          <p className="line-clamp-2 min-h-10 min-w-0 content-center hyphens-auto break-words text-sm font-semibold leading-5 text-slate-700 dark:text-slate-200">
            {title}
          </p>
        </div>
        <div className="mt-4 flex items-baseline gap-2">
          <p className="text-3xl font-bold leading-none tracking-tight tabular-nums text-slate-900 sm:text-4xl dark:text-white">
            {value}
          </p>
          {valueExtra != null ? (
            <span className="text-2xl leading-none text-slate-600 dark:text-slate-300">
              {valueExtra}
            </span>
          ) : null}
        </div>
        <p className="mt-auto min-h-5 truncate pt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          {hint ?? '\u00a0'}
        </p>
      </div>
    </Card>
  );
}
