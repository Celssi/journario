import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { combineTranslations } from './utils';

// Import Finnish translations (you'll need to split these similarly)
import fiTranslations from './locales/fi.json';

// Combine English translations
const enTranslations = combineTranslations();

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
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
  });

export default i18n;
