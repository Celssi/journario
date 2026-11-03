import { toDateLocale } from '@/utils/dateLocale';

/**
 * Shared, locale-aware date formatting.
 * fi → 27.10.2026 · ti 27.10.2026 · klo 11.15
 * en → Oct 27, 2026 · Tue, Oct 27, 2026 · 11:15 AM
 */
type DateInput = Date | string | number;

function toDate(value: DateInput): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isFinnish(language?: string | null): boolean {
  return toDateLocale(language) === 'fi-FI';
}

export function formatDate(value: DateInput, language?: string | null): string {
  const date = toDate(value);
  if (!date) return '';
  return isFinnish(language)
    ? date.toLocaleDateString('fi-FI', { day: 'numeric', month: 'numeric', year: 'numeric' })
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateWithWeekday(value: DateInput, language?: string | null): string {
  const date = toDate(value);
  if (!date) return '';
  const locale = toDateLocale(language);
  const weekday = date.toLocaleDateString(locale, { weekday: 'short' });
  return isFinnish(language)
    ? `${weekday} ${formatDate(date, language)}`
    : `${weekday}, ${formatDate(date, language)}`;
}

export function formatTime(value: DateInput, language?: string | null): string {
  const date = toDate(value);
  if (!date) return '';
  return isFinnish(language)
    ? date.toLocaleTimeString('fi-FI', { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** Time with the Finnish "klo" prefix where appropriate. */
export function formatClockTime(value: DateInput, language?: string | null): string {
  const time = formatTime(value, language);
  if (!time) return '';
  return isFinnish(language) ? `klo ${time}` : time;
}

export function formatDateTime(value: DateInput, language?: string | null): string {
  const date = toDate(value);
  if (!date) return '';
  return isFinnish(language)
    ? `${formatDate(date, language)} klo ${formatTime(date, language)}`
    : `${formatDate(date, language)}, ${formatTime(date, language)}`;
}

export function formatMonthYear(value: DateInput, language?: string | null): string {
  const date = toDate(value);
  if (!date) return '';
  return date.toLocaleDateString(toDateLocale(language), { month: 'long', year: 'numeric' });
}

export function formatShortDayMonth(value: DateInput, language?: string | null): string {
  const date = toDate(value);
  if (!date) return '';
  return isFinnish(language)
    ? `${date.getDate()}.${date.getMonth() + 1}.`
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** "Today" / "Yesterday" or the weekday + date. */
export function formatRelativeDay(
  value: DateInput,
  language: string | null | undefined,
  t: (key: string) => string,
  now = new Date()
): string {
  const date = toDate(value);
  if (!date) return '';
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDay(date, now)) return t('common.date.today');
  if (isSameDay(date, yesterday)) return t('common.date.yesterday');
  return formatDateWithWeekday(date, language);
}
