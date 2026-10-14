import i18n from '@/i18n/config';
import { formatLocaleDate, toDateLocale } from '@/utils/dateLocale';

/**
 * Formats a date to a user-friendly format
 * @param date The date to format
 * @returns Formatted date string (Today, Tomorrow, or date)
 */
const formatDueDate = (date: Date): string => {
  if (!date) return '';

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const isToday = date.toDateString() === today.toDateString();
  const isTomorrow = date.toDateString() === tomorrow.toDateString();

  if (isToday) return i18n.t('common.date.today');
  if (isTomorrow) return i18n.t('common.date.tomorrow');

  return formatLocaleDate(date, i18n.language, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Formats a date with optional time to a user-friendly format
 * @param date The date to format
 * @param dueTime Optional time string in HH:mm format
 * @returns Formatted string (e.g. "Today at 2:00 PM", "Mar 4, 2025 at 2:00 PM")
 */
export const formatDueDateTime = (date: Date, dueTime?: string | null): string => {
  const dateStr = formatDueDate(date);
  if (!dueTime) return dateStr;
  const timeStr = formatTime(dueTime);
  return timeStr ? `${dateStr} ${i18n.t('common.date.at')} ${timeStr}` : dateStr;
};

/**
 * Formats a time to a user-friendly format
 * @param timeString Time string in HH:mm format
 * @returns Formatted time string
 */
export const formatTime = (timeString?: string): string => {
  if (!timeString) return '';

  try {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes);
    return date.toLocaleTimeString(toDateLocale(i18n.language), {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    console.error('Error formatting time:', error);
    return timeString;
  }
};
