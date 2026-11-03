import { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/Card';

interface MiniCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  /** Shown beside the main value (e.g. mood emoji) without breaking number scale */
  valueExtra?: ReactNode;
}

export function MiniCard({ title, value, icon, valueExtra }: MiniCardProps) {
  return (
    <Card className="transition-shadow duration-200 hover:shadow-md">
      <CardContent className="relative">
        <div className="absolute right-4 top-4 hidden rounded-xl sm:block bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          {icon}
        </div>
        <p className="mb-2 text-sm font-medium text-slate-500 sm:pr-14 dark:text-slate-400">
          {title}
        </p>
        <div className="flex flex-wrap items-baseline gap-2">
          <p className="text-2xl font-bold sm:text-3xl tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </p>
          {valueExtra != null ? (
            <span className="text-2xl leading-none text-slate-600 dark:text-slate-300">
              {valueExtra}
            </span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
