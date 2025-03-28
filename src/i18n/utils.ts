import common from './locales/en/common.json';
import navigation from './locales/en/navigation.json';
import landing from './locales/en/landing.json';
import auth from './locales/en/auth.json';
import app from './locales/en/app.json';
import legal from './locales/en/legal.json';
import pricing from './locales/en/pricing.json';
import cookieConsent from './locales/en/cookieConsent.json';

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
  };
};

/**
 * Deep merges two objects
 * @param target The target object to merge into
 * @param source The source object to merge from
 * @returns Merged object
 */
const deepMerge = (target: any, source: any) => {
  const output = { ...target };
  
  for (const key in source) {
    if (isObject(target[key]) && isObject(source[key])) {
      output[key] = deepMerge(target[key], source[key]);
    } else {
      output[key] = source[key];
    }
  }
  
  return output;
};

/**
 * Checks if a value is an object
 * @param item The value to check
 * @returns boolean indicating if the value is an object
 */
const isObject = (item: any): boolean => {
  return item && typeof item === 'object' && !Array.isArray(item);
};