import { format } from 'date-fns';

/** Calendar day key in the user's local timezone (aligns with date-fns calendar cells). */
export function formatLocalDateKey(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Formats a date to a user-friendly format
 * @param date The date to format
 * @returns Formatted date string (Today, Yesterday, or date)
 */
export const formatJournalDate = (date: Date | string): string => {
  if (!date) return '';

  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (dateObj.toDateString() === today.toDateString()) {
    return 'Today';
  } else if (dateObj.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  } else {
    return format(dateObj, 'EEEE, MMMM d, yyyy');
  }
};
