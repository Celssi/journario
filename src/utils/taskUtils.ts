import { format } from 'date-fns';


/**
 * Formats a date to a user-friendly format
 * @param date The date to format
 * @returns Formatted date string (Today, Tomorrow, or date)
 */
export const formatDueDate = (date: Date): string => {
  if (!date) return '';

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const isToday = date.toDateString() === today.toDateString();
  const isTomorrow = date.toDateString() === tomorrow.toDateString();

  if (isToday) return 'Today';
  if (isTomorrow) return 'Tomorrow';

  return format(date, 'MMM d, yyyy');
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
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    console.error('Error formatting time:', error);
    return timeString;
  }
};
