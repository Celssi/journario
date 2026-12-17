import { format } from 'date-fns';

import i18n from '@/i18n/config';
import { formatRelativeDay } from '@/utils/formatDate';

/** Calendar day key in the user's local timezone (aligns with date-fns calendar cells). */
export function formatLocalDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Timestamp at noon local time for a calendar day key (`yyyy-MM-dd`), so grouping by
 * local calendar day lands on that day. Returns `null` for an empty or invalid value.
 */
export function toNoonTimestamp(dateKey: string | null | undefined): Date | null {
  const trimmed = dateKey?.trim();
  if (!trimmed) return null;
  const date = new Date(`${trimmed}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Today" / "Yesterday" or the weekday + date in the current UI language. */
export const formatJournalDate = (date: Date | string, language?: string): string => {
  if (!date) return '';
  return formatRelativeDay(date, language ?? i18n.language, key => i18n.t(key));
};

const AUTO_TITLE_PATTERNS = [
  /^\d{1,2}[./]\d{1,2}[./]\d{4}$/, // 27.10.2026, 10/27/2026
  /^\d{4}-\d{2}-\d{2}$/, // 2026-10-27
  /^[A-Z][a-z]{2,8} \d{1,2}, \d{4}$/, // Oct 27, 2026
];

/** True when the stored title is just the automatic date title (any locale). */
export function isAutoDateTitle(title?: string | null): boolean {
  const trimmed = title?.trim();
  if (!trimmed) return true;
  return AUTO_TITLE_PATTERNS.some(pattern => pattern.test(trimmed));
}
