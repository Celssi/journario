'use client';

import { useSyncExternalStore } from 'react';

import { useTranslation } from '@/hooks/useTranslation';
import {
  formatDate,
  formatDateTime,
  formatDateWithWeekday,
  formatRelativeDay,
} from '@/utils/formatDate';

function subscribeNoop() {
  return () => {};
}

export type DateTextVariant = 'date' | 'weekday' | 'dateTime' | 'relative';

type ClientDateTextProps = {
  date: Date | string | number;
  variant?: DateTextVariant;
};

/** Renders a date with the shared formatter, only on the client (timezone-dependent). */
export function ClientDateText({ date, variant = 'date' }: ClientDateTextProps) {
  const { t, language } = useTranslation();
  const time = new Date(date).getTime();

  const text = useSyncExternalStore(
    subscribeNoop,
    () => {
      if (Number.isNaN(time)) return '';
      if (variant === 'weekday') return formatDateWithWeekday(time, language);
      if (variant === 'dateTime') return formatDateTime(time, language);
      if (variant === 'relative') return formatRelativeDay(time, language, t);
      return formatDate(time, language);
    },
    () => ''
  );

  return <>{text}</>;
}
