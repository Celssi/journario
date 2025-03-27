'use client';

import { Shield } from 'lucide-react';

import React from 'react';

import { useTranslation } from '@/hooks/useTranslation';

export default function PrivacyPolicy() {
  const { t } = useTranslation();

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
              <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
              <h1 className="text-2xl md:text-5xl font-bold text-gray-800 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                {t('legal.privacyPolicy.title')}
              </h1>
            </div>
            <h2 className="text-xl sm:text-2xl text-center text-gray-600 dark:text-gray-300">
              {t('legal.privacyPolicy.subtitle')}
            </h2>
          </div>
        </div>

        <div className="space-y-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-8 shadow-lg">
          {/* Sections */}
          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.privacyPolicy.sections.introduction.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.privacyPolicy.sections.introduction.content')}
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.privacyPolicy.sections.informationWeCollect.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.privacyPolicy.sections.informationWeCollect.content')}
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.privacyPolicy.sections.howWeUseYourInformation.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.privacyPolicy.sections.howWeUseYourInformation.content')}
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.privacyPolicy.sections.informationSharing.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.privacyPolicy.sections.informationSharing.content')}
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.privacyPolicy.sections.dataSecurity.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.privacyPolicy.sections.dataSecurity.content')}
            </p>
          </section>

          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-6 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.privacyPolicy.sections.contact.title')}
            </h2>
            <p className="text-gray-700 dark:text-gray-300">
              {t('legal.privacyPolicy.sections.contact.intro')}
            </p>
            <p className="mt-4 text-gray-700 dark:text-gray-300 pl-4">
              {t('legal.privacyPolicy.sections.contact.email')}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
