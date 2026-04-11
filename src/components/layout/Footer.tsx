'use client';

import Link from 'next/link';

import { useTranslation } from '@/hooks/useTranslation';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useTranslation();

  const linkClass =
    'text-gray-600 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400';

  return (
    <footer className="w-full min-w-0 max-w-full bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 backdrop-blur-sm">
      <div className="container mx-auto min-w-0 max-w-full px-4 py-4 sm:py-5">
        <div className="flex w-full min-w-0 max-w-full flex-col items-center justify-center gap-2 sm:flex-row sm:flex-wrap sm:gap-x-4 sm:gap-y-1">
          <ul
            className="flex min-w-0 max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-sm"
            role="list"
          >
            <li>
              <Link href="/blog" className={linkClass}>
                {t('navigation.topNav.blog')}
              </Link>
            </li>
            <li>
              <Link href="/pricing" className={linkClass}>
                {t('navigation.topNav.pricing')}
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className={linkClass}>
                {t('navigation.footer.privacyPolicy')}
              </Link>
            </li>
            <li>
              <Link href="/terms-of-service" className={linkClass}>
                {t('navigation.footer.termsOfService')}
              </Link>
            </li>
            <li>
              <Link href="/cookie-policy" className={linkClass}>
                {t('navigation.footer.cookiePolicy')}
              </Link>
            </li>
          </ul>

          <span className="hidden text-gray-400 dark:text-slate-500 sm:inline" aria-hidden>
            ·
          </span>
          <p className="min-w-0 max-w-full shrink text-center text-balance text-xs text-gray-600 dark:text-gray-400 sm:text-sm">
            {t('navigation.footer.copyright', { year: currentYear })}
          </p>
        </div>
      </div>
    </footer>
  );
}
