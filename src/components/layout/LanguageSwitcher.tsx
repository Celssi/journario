'use client';

import { useEffect, useMemo, useState } from 'react';

import i18n from '@/i18n/config';

type SupportedLang = 'en' | 'fi';

const normalizeLang = (lng: string): SupportedLang => {
  const base = lng.split('-')[0]?.toLowerCase();
  return base === 'fi' ? 'fi' : 'en';
};

export function LanguageSwitcher({
  variant = 'compact',
}: {
  variant?: 'compact' | 'full';
}) {
  const [lang, setLang] = useState<SupportedLang>(() => normalizeLang(i18n.language || 'en'));

  useEffect(() => {
    const onChanged = (lng: string) => setLang(normalizeLang(lng));
    i18n.on('languageChanged', onChanged);
    return () => {
      i18n.off('languageChanged', onChanged);
    };
  }, []);

  const label = useMemo(() => {
    if (variant === 'full') return lang === 'fi' ? 'Suomi' : 'English';
    return lang.toUpperCase();
  }, [lang, variant]);

  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(lang === 'en' ? 'fi' : 'en')}
      className="px-3 py-2 text-sm font-medium rounded-md border border-surface bg-white/80 hover:bg-white text-gray-700 dark:bg-white/5 dark:hover:bg-white/10 dark:text-gray-200 transition-colors duration-200"
      aria-label={lang === 'en' ? 'Switch language to Finnish' : 'Vaihda kieli englanniksi'}
    >
      {label}
    </button>
  );
}

