import { useTranslation as useI18nTranslation } from 'react-i18next';

import { normalizeLanguage } from '@/i18n/language';

export const useTranslation = (namespace?: string) => {
  const { t, i18n } = useI18nTranslation(namespace);

  return {
    t,
    /** Current UI language ('fi' | 'en'). */
    language: normalizeLanguage(i18n.resolvedLanguage || i18n.language),
  };
};
