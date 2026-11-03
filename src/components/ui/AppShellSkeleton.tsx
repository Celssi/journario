'use client';

import { useTranslation } from '@/hooks/useTranslation';

function Bar({ className }: { className: string }) {
  return <div className={`rounded-lg bg-slate-200/80 dark:bg-slate-700/60 ${className}`} />;
}

/** Neutral placeholder for the app while auth state is being resolved. */
export function AppShellSkeleton() {
  const { t } = useTranslation();

  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8 animate-pulse"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">{t('common.loading')}</span>
      <Bar className="h-8 w-48" />
      <Bar className="mt-3 h-4 w-72 max-w-full" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map(item => (
          <Bar key={item} className="h-24" />
        ))}
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Bar className="h-56" />
        <Bar className="h-56" />
      </div>
    </div>
  );
}

/** Page-level loading placeholder shaped like the page that is loading. */
export function PageSkeleton({ variant = 'list' }: { variant?: 'list' | 'detail' | 'analytics' }) {
  const { t } = useTranslation();

  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8 animate-pulse"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">{t('common.loading')}</span>
      <Bar className="h-9 w-52" />
      {variant === 'list' && (
        <>
          <Bar className="mt-8 h-14 w-full" />
          <div className="mt-5 flex gap-3">
            <Bar className="h-10 w-64" />
            <Bar className="ml-auto hidden h-10 w-56 md:block" />
          </div>
          <div className="mt-6 space-y-3">
            {[0, 1, 2, 3, 4].map(item => (
              <Bar key={item} className="h-16" />
            ))}
          </div>
        </>
      )}
      {variant === 'detail' && (
        <div className="mt-8 max-w-3xl space-y-4">
          <Bar className="h-4 w-40" />
          <Bar className="h-64" />
          <div className="flex gap-2">
            <Bar className="h-6 w-16" />
            <Bar className="h-6 w-20" />
          </div>
        </div>
      )}
      {variant === 'analytics' && (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map(item => (
              <Bar key={item} className="h-24" />
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Bar className="h-72" />
            <Bar className="h-72" />
          </div>
        </>
      )}
    </div>
  );
}
