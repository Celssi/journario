'use client';

import Link from 'next/link';

import { useDocumentTitle } from '@/components/layout/RouteTitle';
import { useAuthUser } from '@/hooks/useAuthUser';
import { useTranslation } from '@/hooks/useTranslation';
import { formatPageTitle } from '@/utils/pageTitle';

const primaryClass =
  'inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600';
const outlineClass =
  'inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800';

export default function NotFound() {
  const { t } = useTranslation();
  const { user, loading } = useAuthUser();
  const pageTitle = formatPageTitle(t('common.pageTitles.notFound'));

  useDocumentTitle(pageTitle);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="mb-2 text-6xl font-bold text-blue-600 dark:text-blue-400">404</p>
        <h1 className="mb-4 text-2xl font-bold text-gray-800 dark:text-gray-100">
          {t('common.notFound.title')}
        </h1>
        <p className="mb-8 text-gray-600 dark:text-gray-400">{t('common.notFound.description')}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          {user ? (
            <Link href="/app" className={primaryClass}>
              {t('common.notFound.goToApp')}
            </Link>
          ) : (
            <Link href="/home" className={primaryClass}>
              {t('common.notFound.goHome')}
            </Link>
          )}
          {loading ? null : user ? (
            <Link href="/home" className={outlineClass}>
              {t('common.notFound.goHome')}
            </Link>
          ) : (
            <Link href="/login" className={outlineClass}>
              {t('common.notFound.signIn')}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
