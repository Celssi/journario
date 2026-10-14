'use client';

import { useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';

import { toDateLocale } from '@/utils/dateLocale';

function subscribeNoop() {
  return () => {};
}

type ClientDateTextProps = {
  date: Date | string | number;
  options?: Intl.DateTimeFormatOptions;
};

export function ClientDateText({ date, options }: ClientDateTextProps) {
  const { i18n } = useTranslation();
  const locale = toDateLocale(i18n.resolvedLanguage || i18n.language || 'en');
  const time = new Date(date).getTime();

  const text = useSyncExternalStore(
    subscribeNoop,
    () => {
      if (Number.isNaN(time)) {
        return '';
      }
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return new Date(time).toLocaleDateString(locale, { timeZone, ...options });
    },
    () => ''
  );

  return <>{text}</>;
}
