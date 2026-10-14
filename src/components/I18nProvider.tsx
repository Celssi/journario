'use client';

import { ReactNode, useEffect } from 'react';

import i18n from '@/i18n/config';

interface I18nProviderProps {
  children: ReactNode;
}

function languageToHtmlLang(lng: string): string {
  return lng.toLowerCase().startsWith('fi') ? 'fi' : 'en';
}

export function I18nProvider({ children }: I18nProviderProps) {
  useEffect(() => {
    const syncLang = (lng: string) => {
      document.documentElement.lang = languageToHtmlLang(lng);
    };

    syncLang(i18n.resolvedLanguage || i18n.language || 'en');
    i18n.on('languageChanged', syncLang);
    return () => {
      i18n.off('languageChanged', syncLang);
    };
  }, []);

  return <>{children}</>;
}
