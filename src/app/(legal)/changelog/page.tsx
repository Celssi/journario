'use client';

import { Shield } from 'lucide-react';

import React from 'react';

import { useTranslation } from '@/hooks/useTranslation';

export default function Changelog() {
  const { t } = useTranslation();

  const featuresV010 = [
    t('legal.changelog.versions.v0_1_0.features.basicJournal'),
    t('legal.changelog.versions.v0_1_0.features.authentication'),
    t('legal.changelog.versions.v0_1_0.features.darkMode'),
    t('legal.changelog.versions.v0_1_0.features.responsive'),
    t('legal.changelog.versions.v0_1_0.features.search'),
  ];

  const featuresV020 = [
    t('legal.changelog.versions.v0_2_0.features.enhancedUI'),
    t('legal.changelog.versions.v0_2_0.features.journalFilters'),
    t('legal.changelog.versions.v0_2_0.features.analytics'),
    t('legal.changelog.versions.v0_2_0.features.performance'),
  ];

  return (
    <div className="relative min-h-screen">
      {/* Content */}
      <div className="relative z-0 container mx-auto px-4 py-4 max-w-4xl">
        <div className="flex flex-col gap-8 mt-4 md:mt-8 mb-8">
          <div className="flex flex-col items-center justify-center gap-2 sm:gap-4 mb-4 px-8 sm:px-4">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-600 dark:text-indigo-400" />
              <h1 className="text-3xl md:text-5xl font-bold text-gray-800 dark:text-white bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                {t('legal.changelog.title')}
              </h1>
            </div>
            <h2 className="text-xl sm:text-2xl text-center text-gray-600 dark:text-gray-300">
              {t('legal.changelog.subtitle')}
            </h2>
          </div>
        </div>

        <div className="space-y-8 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-xl p-4 sm:p-8 shadow-lg">
          {/* Version 0.2.0 */}
          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-4 sm:p-6 rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 dark:text-white">
                {t('legal.changelog.versions.v0_2_0.title')}
              </h2>
              <span className="text-sm sm:text-base text-gray-500 dark:text-gray-400 sm:ml-auto">
                {t('legal.changelog.versions.v0_2_0.date')}
              </span>
            </div>
            <div className="space-y-6">
              <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300">
                {t('legal.changelog.versions.v0_2_0.intro')}
              </p>
              <ul className="space-y-3 text-gray-700 dark:text-gray-300 list-none">
                {featuresV020.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-1.5 h-1.5 mt-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    <span className="text-base sm:text-lg">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Version 0.1.0 */}
          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-4 sm:p-6 rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 dark:text-white">
                {t('legal.changelog.versions.v0_1_0.title')}
              </h2>
              <span className="text-sm sm:text-base text-gray-500 dark:text-gray-400 sm:ml-auto">
                {t('legal.changelog.versions.v0_1_0.date')}
              </span>
            </div>
            <div className="space-y-6">
              <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300">
                {t('legal.changelog.versions.v0_1_0.intro')}
              </p>
              <ul className="space-y-3 text-gray-700 dark:text-gray-300 list-none">
                {featuresV010.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-1.5 h-1.5 mt-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                    <span className="text-base sm:text-lg">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Future versions will be added here */}
          <div className="border-t border-gray-200 dark:border-gray-800" />

          <section className="transition-all duration-200 hover:bg-white/50 dark:hover:bg-gray-900/50 p-4 sm:p-6 rounded-lg">
            <h2 className="text-2xl sm:text-3xl font-semibold mb-4 text-gray-800 dark:text-white">
              {t('legal.changelog.futureUpdates.title')}
            </h2>
            <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300">
              {t('legal.changelog.futureUpdates.content')}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
