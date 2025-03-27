import { createInstance } from 'i18next';
import resourcesToBackend from 'i18next-resources-to-backend';
import { initReactI18next } from 'react-i18next/initReactI18next';

export const initI18next = async (lng: string, ns: string) => {
  const i18nInstance = createInstance();

  await i18nInstance
    .use(initReactI18next)
    .use(resourcesToBackend((language: string) => 
      import(`./locales/${language}.json`)))
    .init({
      lng,
      ns,
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
    });

  return i18nInstance;
}; 