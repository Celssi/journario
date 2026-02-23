import { useTranslation as useI18nTranslation } from 'react-i18next';

export const useTranslation = (namespace?: string) => {
  const { t } = useI18nTranslation(namespace);

  return {
    t,
  };
};
