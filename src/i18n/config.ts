import i18n, { type InitOptions } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import { initReactI18next } from 'react-i18next';

import { combineTranslations } from './utils';

const enTranslations = combineTranslations('en');
const fiTranslations = combineTranslations('fi');

i18n.use(LanguageDetector).use(initReactI18next);

const options: InitOptions = {
  supportedLngs: ['en', 'fi'],
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  resources: {
    en: {
      translation: enTranslations,
    },
    fi: {
      translation: fiTranslations,
    },
  },
  // Provided by i18next-browser-languagedetector
  detection: {
    order: ['localStorage', 'navigator'],
    caches: ['localStorage'],
  } as unknown as InitOptions['detection'],
};

i18n.init(options);

export default i18n;
