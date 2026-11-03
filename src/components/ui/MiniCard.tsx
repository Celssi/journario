import { ReactNode } from 'react';

import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface MiniCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  /** Shown beside the main value (e.g. mood emoji) without breaking number scale */
  valueExtra?: ReactNode;
  /** Small secondary text beside the value (wraps under it on mobile) */
  hint?: ReactNode;
  className?: string;
}

/**
 * Compact stat tile: small icon chip inline with the label, then value and hint.
 * Label and hint reserve fixed heights so values line up across a row.
 */
export function MiniCard({ title, value, icon, valueExtra, hint, className }: MiniCardProps) {
  return (
    <Card
      className={cn(
        'h-full p-3 transition-shadow duration-200 hover:shadow-md sm:px-4 sm:py-3.5',
        className
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md sm:rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 text-white sm:h-8 sm:w-8 dark:from-blue-400 dark:to-blue-600 dark:text-slate-950 [&>svg]:h-3.5 [&>svg]:w-3.5 sm:[&>svg]:h-4 sm:[&>svg]:w-4">
            {icon}
          </div>
          <p className="line-clamp-2 min-w-0 hyphens-auto break-words text-[11px] font-semibold leading-4 text-slate-700 sm:text-sm sm:leading-5 dark:text-slate-200">
            {title}
          </p>
        </div>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-2">
          <p className="text-2xl font-bold leading-none tracking-tight tabular-nums text-slate-900 sm:text-3xl dark:text-white">
            {value}
          </p>
          {valueExtra != null ? (
            <span className="text-xl leading-none text-slate-600 dark:text-slate-300">
              {valueExtra}
            </span>
          ) : null}
          {hint != null ? (
            <span className="min-w-0 basis-full truncate text-xs leading-4 text-slate-600 sm:basis-auto dark:text-slate-300">
              {hint}
            </span>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
