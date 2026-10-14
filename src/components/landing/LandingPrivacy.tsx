'use client';

import { Download, Lock, Trash2 } from 'lucide-react';

import Link from 'next/link';

import { useTranslation } from '@/hooks/useTranslation';

export function LandingPrivacy() {
  const { t } = useTranslation();

  const items = [
    {
      icon: Lock,
      title: t('landing.privacy.items.owned.title'),
      description: t('landing.privacy.items.owned.description'),
    },
    {
      icon: Download,
      title: t('landing.privacy.items.export.title'),
      description: t('landing.privacy.items.export.description'),
    },
    {
      icon: Trash2,
      title: t('landing.privacy.items.delete.title'),
      description: t('landing.privacy.items.delete.description'),
    },
  ];

  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 md:text-4xl dark:text-white">
            {t('landing.privacy.title')}
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-300">
            {t('landing.privacy.subtitle')}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {items.map(item => (
            <div
              key={item.title}
              className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700/50 dark:bg-gray-900"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center">
          <Link
            href="/privacy-policy"
            className="text-sm font-medium text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
          >
            {t('landing.privacy.policyLink')}
          </Link>
        </p>
      </div>
    </section>
  );
}
