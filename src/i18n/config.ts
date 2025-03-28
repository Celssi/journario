import i18n from 'i18next';

import { initReactI18next } from 'react-i18next';

// Import English translations
import { combineTranslations } from './utils';

// Combine English translations
const enTranslations = combineTranslations();

i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
  resources: {
    en: {
      translation: enTranslations,
    },
  },
});

export default i18n;
