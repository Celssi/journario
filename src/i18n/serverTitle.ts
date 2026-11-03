import { cookies, headers } from 'next/headers';

import { LANGUAGE_COOKIE, type SupportedLanguage, resolveRequestLanguage } from '@/i18n/language';
import enCommon from '@/i18n/locales/en/common.json';
import fiCommon from '@/i18n/locales/fi/common.json';
import { formatPageTitle } from '@/utils/pageTitle';

type PageTitleKey = keyof typeof enCommon.pageTitles;

export const DEFAULT_TITLES: Record<SupportedLanguage, string> = {
  en: 'Journario – Journal and Task App',
  fi: 'Journario – päiväkirja ja tehtävät',
};

export async function requestLanguage(): Promise<SupportedLanguage> {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  return resolveRequestLanguage(
    cookieStore.get(LANGUAGE_COOKIE)?.value,
    headerList.get('accept-language')
  );
}

/** Localized "<Page> | Journario" title for server metadata (no English flash before hydration). */
export async function serverPageTitle(key: PageTitleKey): Promise<string> {
  const language = await requestLanguage();
  const titles = language === 'fi' ? fiCommon.pageTitles : enCommon.pageTitles;
  return formatPageTitle(titles[key]);
}
