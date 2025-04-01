import app from './locales/en/app.json';
import auth from './locales/en/auth.json';
import common from './locales/en/common.json';
import cookieConsent from './locales/en/cookieConsent.json';
import landing from './locales/en/landing.json';
import legal from './locales/en/legal.json';
import navigation from './locales/en/navigation.json';
import news from './locales/en/news.json';
import pricing from './locales/en/pricing.json';


/**
 * Combines all translation files into a single object
 * @returns Combined translations object
 */
export const combineTranslations = () => {
  return {
    common,
    navigation,
    landing,
    auth,
    app,
    legal,
    pricing,
    cookieConsent,
    news,
  };
};
