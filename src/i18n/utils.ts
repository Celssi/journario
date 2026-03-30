import { type ResourceKey } from 'i18next';

import app from './locales/en/app.json';
import auth from './locales/en/auth.json';
import common from './locales/en/common.json';
import cookieConsent from './locales/en/cookieConsent.json';
import landing from './locales/en/landing.json';
import legal from './locales/en/legal.json';
import navigation from './locales/en/navigation.json';
import news from './locales/en/news.json';
import pricing from './locales/en/pricing.json';
import appFi from './locales/fi/app.json';
import authFi from './locales/fi/auth.json';
import commonFi from './locales/fi/common.json';
import cookieConsentFi from './locales/fi/cookieConsent.json';
import landingFi from './locales/fi/landing.json';
import legalFi from './locales/fi/legal.json';
import navigationFi from './locales/fi/navigation.json';
import newsFi from './locales/fi/news.json';
import pricingFi from './locales/fi/pricing.json';

/**
 * Combines all translation files into a single object
 * @returns Combined translations object
 */
export type SupportedLanguage = 'en' | 'fi';

const TRANSLATIONS_BY_LANGUAGE: Record<SupportedLanguage, ResourceKey> = {
  en: {
    common,
    navigation,
    landing,
    auth,
    app,
    legal,
    pricing,
    cookieConsent,
    news,
  },
  fi: {
    common: commonFi,
    navigation: navigationFi,
    landing: landingFi,
    auth: authFi,
    app: appFi,
    legal: legalFi,
    pricing: pricingFi,
    cookieConsent: cookieConsentFi,
    news: newsFi,
  },
};

export const combineTranslations = (language: SupportedLanguage = 'en'): ResourceKey => {
  return TRANSLATIONS_BY_LANGUAGE[language];
};
