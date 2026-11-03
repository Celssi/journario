import { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/Card';

interface MiniCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  /** Shown beside the main value (e.g. mood emoji) without breaking number scale */
  valueExtra?: ReactNode;
  /** Compact control rendered beside the value (e.g. a period switch) */
  action?: ReactNode;
}

export function MiniCard({ title, value, icon, valueExtra, action }: MiniCardProps) {
  return (
    <Card className="h-full transition-shadow duration-200 hover:shadow-md">
      <CardContent className="flex h-full flex-col">
        <div className="mb-2 flex items-start justify-between gap-3">
          <p className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-slate-600 dark:text-slate-300">
            {title}
          </p>
          <div className="hidden shrink-0 rounded-xl bg-blue-50 p-2.5 text-blue-600 sm:block dark:bg-blue-500/10 dark:text-blue-400">
            {icon}
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-2">
            <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              {value}
            </p>
            {valueExtra != null ? (
              <span className="text-2xl leading-none text-slate-600 dark:text-slate-300">
                {valueExtra}
              </span>
            ) : null}
          </div>
          {action}
        </div>
      </CardContent>
    </Card>
  );
}
