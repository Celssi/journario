import { eachDayOfInterval, endOfMonth, format, isSameDay, startOfMonth } from 'date-fns';
import { observer } from 'mobx-react-lite';

import React, { useEffect, useMemo, useState } from 'react';

import { formatCalendarDayLabel, weekdayHeaders } from '@/components/journal/calendarFormat';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useTranslation } from '@/hooks/useTranslation';
import i18n from '@/i18n/config';
import { JournalEntry } from '@/models/journal';
import { JournalStore } from '@/stores';
import { toDateLocale } from '@/utils/dateLocale';
import { formatMonthYear } from '@/utils/formatDate';
import { formatLocalDateKey } from '@/utils/journalUtils';

interface JournalCalendarProps {
  className?: string;
  onDateSelect: (date: Date) => void;
  selectedDate: Date | null;
}

export const JournalCalendar: React.FC<JournalCalendarProps> = observer(
  ({ className, onDateSelect, selectedDate }) => {
    const { t, language } = useTranslation();
    const locale = toDateLocale(language);
    // Monday-first short weekday names in the UI language (2024-01-01 was a Monday).
    const weekdayFormatter = useMemo(
      () => new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' }),
      [locale]
    );
    const weekdayLongFormatter = useMemo(
      () => new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }),
      [locale]
    );
    const weekdays = useMemo(
      () => weekdayHeaders(weekdayFormatter, weekdayLongFormatter),
      [weekdayFormatter, weekdayLongFormatter]
    );
    const dayLabelFormatter = useMemo(
      () =>
        new Intl.DateTimeFormat(locale, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }),
      [locale]
    );
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [entriesByDate, setEntriesByDate] = useState<Record<string, JournalEntry[]>>({});
    const [today] = useState(() => new Date());

    // Get all entries from the store
    const allEntries = JournalStore.entries;

    useEffect(() => {
      // Group entries by date
      const groupedEntries: Record<string, JournalEntry[]> = {};
      allEntries.forEach(entry => {
        const dateStr = formatLocalDateKey(entry.createdAt);
        if (!groupedEntries[dateStr]) {
          groupedEntries[dateStr] = [];
        }
        groupedEntries[dateStr].push(entry);
      });
      setEntriesByDate(groupedEntries);
    }, [allEntries]);

    const daysInMonth = eachDayOfInterval({
      start: startOfMonth(currentMonth),
      end: endOfMonth(currentMonth),
    });

    const previousMonth = () => {
      setCurrentMonth(prev => {
        const newDate = new Date(prev);
        newDate.setMonth(prev.getMonth() - 1);
        return newDate;
      });
    };

    const nextMonth = () => {
      setCurrentMonth(prev => {
        const newDate = new Date(prev);
        newDate.setMonth(prev.getMonth() + 1);
        return newDate;
      });
    };

    const goToCurrentMonth = () => {
      setCurrentMonth(new Date());
    };

    return (
      <Card className={`p-4 ${className || ''}`}>
        <div className="flex justify-between items-center mb-4">
          <Button
            variant="text"
            onClick={previousMonth}
            aria-label={t('app.journal.calendar.previousMonth')}
            title={t('app.journal.calendar.previousMonth')}
            className="h-11 w-11 p-0"
          >
            <svg
              aria-hidden
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </Button>
          <div className="flex gap-2 items-center">
            <span
              className="text-lg font-medium capitalize text-gray-800 dark:text-gray-200"
              aria-live="polite"
            >
              {formatMonthYear(currentMonth, i18n.language)}
            </span>
            <Button variant="text" size="sm" onClick={goToCurrentMonth}>
              {t('app.journal.calendar.today')}
            </Button>
          </div>
          <Button
            variant="text"
            onClick={nextMonth}
            aria-label={t('app.journal.calendar.nextMonth')}
            title={t('app.journal.calendar.nextMonth')}
            className="h-11 w-11 p-0"
          >
            <svg
              aria-hidden
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </Button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {weekdays.map(day => (
            <div
              key={day.key}
              className="flex items-center justify-center h-8 w-10 mx-auto font-medium text-sm text-gray-700 dark:text-gray-300"
            >
              <abbr title={day.long} className="no-underline">
                {day.short}
              </abbr>
            </div>
          ))}
          {Array.from({
            length:
              startOfMonth(currentMonth).getDay() === 0
                ? 6
                : startOfMonth(currentMonth).getDay() - 1,
          }).map((_, index) => (
            <div key={`empty-start-${index}`} className="h-10" />
          ))}
          {daysInMonth.map(day => {
            const dateStr = formatLocalDateKey(day);
            const hasEntries = Boolean(entriesByDate[dateStr]?.length);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isToday = today ? isSameDay(day, today) : false;

            return (
              <Button
                key={dateStr}
                variant="text"
                size="sm"
                className={`
                  relative h-10 w-10 mx-auto flex items-center justify-center text-sm rounded-full
                  text-gray-700 dark:text-gray-300
                  ${isToday ? 'ring-2 ring-blue-500/50 dark:ring-blue-400/50' : ''}
                  ${isSelected ? 'bg-blue-600 text-white dark:bg-blue-500' : ''}
                  ${hasEntries && !isSelected ? 'bg-blue-600/20 dark:bg-blue-400/20 text-blue-600 dark:text-blue-400 hover:text-gray-900 dark:hover:text-white' : 'hover:text-gray-900 dark:hover:text-white'}
                `}
                onClick={() => onDateSelect(day)}
                aria-label={
                  hasEntries
                    ? `${formatCalendarDayLabel(dayLabelFormatter, day)}, ${t('app.journal.calendar.hasEntries')}`
                    : formatCalendarDayLabel(dayLabelFormatter, day)
                }
                aria-pressed={Boolean(isSelected)}
                aria-current={isToday ? 'date' : undefined}
              >
                {format(day, 'd')}
                {hasEntries && !isSelected && (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-blue-600 dark:bg-blue-500"></span>
                )}
              </Button>
            );
          })}
        </div>
      </Card>
    );
  }
);
