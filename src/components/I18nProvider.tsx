'use client';

import type { i18n as I18nInstance } from 'i18next';

import { ReactNode, useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';

import i18n from '@/i18n/config';
import { type SupportedLanguage, normalizeLanguage } from '@/i18n/language';

interface I18nProviderProps {
  children: ReactNode;
  /** Language the server rendered with (from the language cookie / Accept-Language). */
  initialLanguage: SupportedLanguage;
}

const isBrowser = typeof window !== 'undefined';

// The language the browser detector picked (cookie → localStorage → navigator) before we
// align the client with the server-rendered language for hydration.
const detectedLanguage: SupportedLanguage = normalizeLanguage(
  isBrowser ? i18n.resolvedLanguage || i18n.language : 'en'
);
let hydrationAligned = false;

function createInstance(initialLanguage: SupportedLanguage): I18nInstance {
  if (!isBrowser) {
    // Per-request instance on the server so concurrent requests never share a language.
    return i18n.cloneInstance({ lng: initialLanguage });
  }
  if (!hydrationAligned) {
    hydrationAligned = true;
    if (normalizeLanguage(i18n.language) !== initialLanguage) {
      void i18n.changeLanguage(initialLanguage);
    }
  }
  return i18n;
}

export function I18nProvider({ children, initialLanguage }: I18nProviderProps) {
  const [instance] = useState(() => createInstance(initialLanguage));

  useEffect(() => {
    const syncLang = (lng: string) => {
      document.documentElement.lang = normalizeLanguage(lng);
    };

    // Legacy visitors may only have a localStorage preference (no cookie yet): apply it
    // after hydration so the server and client markup match.
    if (detectedLanguage !== initialLanguage) {
      void i18n.changeLanguage(detectedLanguage);
    } else {
      // Persist the language in the cookie so the next server render matches.
      void i18n.changeLanguage(initialLanguage);
    }
    syncLang(i18n.resolvedLanguage || i18n.language || initialLanguage);
    i18n.on('languageChanged', syncLang);
    return () => {
      i18n.off('languageChanged', syncLang);
    };
  }, [initialLanguage]);

  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}
