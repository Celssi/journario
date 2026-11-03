'use client';

import { useTranslation } from 'react-i18next';

import { normalizeLanguage } from '@/i18n/language';

export function LanguageSwitcher({ variant = 'compact' }: { variant?: 'compact' | 'full' }) {
  const { i18n } = useTranslation();
  const lang = normalizeLanguage(i18n.resolvedLanguage || i18n.language);
  const label = variant === 'full' ? (lang === 'fi' ? 'Suomi' : 'English') : lang.toUpperCase();

  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(lang === 'en' ? 'fi' : 'en')}
      className="min-h-11 min-w-11 px-3 py-2 text-sm font-medium rounded-md border border-surface bg-white/80 hover:bg-white text-gray-700 dark:bg-white/5 dark:hover:bg-white/10 dark:text-gray-200 transition-colors duration-200"
      aria-label={lang === 'en' ? 'Switch language to Finnish' : 'Vaihda kieli englanniksi'}
      lang={lang === 'en' ? 'en' : 'fi'}
    >
      {label}
    </button>
  );
}
