'use client';

import Link from 'next/link';

import { useTranslation } from '@/hooks/useTranslation';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useTranslation();

  return (
    <footer className="bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-800 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
          {/* Product Column */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
              {t('navigation.footer.product')}
            </h4>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/app/dashboard"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.topNav.dashboard')}
                </Link>
              </li>
              <li>
                <Link
                  href="/app/journal"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.topNav.journal')}
                </Link>
              </li>
              <li>
                <Link
                  href="/app/tasks"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.topNav.tasks')}
                </Link>
              </li>
              <li>
                <Link
                  href="/app/analytics"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.topNav.analytics')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
              {t('navigation.footer.resources')}
            </h4>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/docs"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.footer.documentation')}
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.topNav.blog')}
                </Link>
              </li>
              <li>
                <Link
                  href="/news"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.topNav.news')}
                </Link>
              </li>
              <li>
                <Link
                  href="/changelog"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.footer.changelog')}
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.topNav.pricing')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
              {t('navigation.footer.legal')}
            </h4>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.footer.privacyPolicy')}
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-of-service"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.footer.termsOfService')}
                </Link>
              </li>
              <li>
                <Link
                  href="/cookie-policy"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  {t('navigation.footer.cookiePolicy')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Other Projects Column */}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
              {t('navigation.footer.otherProjects')}
            </h4>
            <ul className="space-y-1.5">
              <li>
                <a
                  href="https://laurimukkala.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  LauriMukkala.com — fantasy stories & webbooks.
                </a>
              </li>
              <li>
                <a
                  href="https://wryterio.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Wryterio
                </a>
              </li>
              <li>
                <a
                  href="https://esotericwitch.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Esoteric Witch
                </a>
              </li>
              <li>
                <a
                  href="https://celssi.fi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-earth-primary dark:text-gray-400 dark:hover:text-earth-primary-dark inline-block"
                >
                  Celssi
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">
            Journario
          </h3>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-2">
            {t('navigation.footer.tagline')}
          </p>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-4 text-sm">
            {t('navigation.footer.bundleNotePrefix')}{' '}
            <a
              href="https://laurimukkala.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-earth-primary dark:hover:text-earth-primary-dark"
            >
              {t('navigation.footer.bundleNoteLinkText')}
            </a>
            {t('navigation.footer.bundleNoteSuffix')}
          </p>
          <p className="text-center text-gray-600 dark:text-gray-400">
            {t('navigation.footer.copyright', { year: currentYear })}
          </p>
        </div>
      </div>
    </footer>
  );
}
