'use client';

import { useEffect } from 'react';

import Link from 'next/link';

import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useTranslation();

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.error('App section error:', error);
    }
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="mb-4 text-2xl font-bold text-gray-800 dark:text-gray-100">
          {t('common.errorPage.title')}
        </h1>
        <p className="mb-8 text-gray-600 dark:text-gray-400">{t('common.errorPage.description')}</p>
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button onClick={reset} variant="primary">
            {t('common.errorPage.tryAgain')}
          </Button>
          <Link href="/app">
            <Button variant="outline">{t('common.errorPage.backToDashboard')}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
