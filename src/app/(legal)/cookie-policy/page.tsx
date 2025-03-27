'use client';

import { Cookie } from 'lucide-react';

import React from 'react';

import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';

interface CookieType {
  title: string;
  description: string;
}

const ResetCookiePreferences = () => {
  const { t } = useTranslation();
  const handleReset = () => {
    localStorage.removeItem('cookieConsent');
    window.location.reload();
  };

  return (
    <div className="mt-6 flex flex-col items-start gap-4">
      <p className="text-gray-700 dark:text-gray-300">{t('legal.cookiePolicy.resetPreferences')}</p>
      <Button variant="outline" onClick={handleReset}>
        {t('legal.cookiePolicy.resetButton')}
      </Button>
    </div>
  );
};

export default function CookiePolicy() {
  const { t } = useTranslation();

  const purposes = t('legal.cookiePolicy.sections.howWeUseCookies.purposes', {
    returnObjects: true,
  }) as string[];
  const cookieTypes = t('legal.cookiePolicy.sections.typesOfCookies.types', {
    returnObjects: true,
  }) as CookieType[];

  return (
    <div className="relative min-h-screen">
      {/* Background Image with Overlay */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: 'url("/background.jpg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/70 to-white/80 dark:from-black/80 dark:via-black/70 dark:to-black/80 backdrop-blur-sm" />
      </div>

      {/* Content */}
      <div className="relative z-0 container mx-auto px-4 py-4 max-w-4xl">
        <div className="flex flex-col gap-8 mt-4 md:mt-8 mb-8">
          <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 mb-4 px-8 sm:px-4">
            <div className="flex items-center gap-3">
              <Cookie className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                {t('legal.cookiePolicy.title')}
              </h1>
            </div>
            <h2 className="text-xl sm:text-2xl text-center text-gray-600 dark:text-gray-300">
              {t('legal.cookiePolicy.subtitle')}
            </h2>
          </div>
        </div>

        <div className="space-y-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          {/* Sections */}
          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.cookiePolicy.sections.whatAreCookies.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.cookiePolicy.sections.whatAreCookies.content')}
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.cookiePolicy.sections.howWeUseCookies.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.cookiePolicy.sections.howWeUseCookies.intro')}
            </p>
            <ul className="mt-4 space-y-2 text-gray-700 dark:text-gray-300 list-disc pl-6">
              {purposes.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.cookiePolicy.sections.typesOfCookies.title')}
            </h2>
            <div className="space-y-4">
              {cookieTypes.map((item, index) => (
                <div key={index}>
                  <h3 className="text-xl font-semibold mb-2 text-gray-800 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.cookiePolicy.sections.managingCookies.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.cookiePolicy.sections.managingCookies.content')}
            </p>
            <ResetCookiePreferences />
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.cookiePolicy.sections.contact.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.cookiePolicy.sections.contact.intro')}
            </p>
            <p className="mt-4 text-gray-700 dark:text-gray-300">
              {t('legal.cookiePolicy.sections.contact.email')}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
