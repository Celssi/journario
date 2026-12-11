'use client';

import { parseISO } from 'date-fns';
import { CalendarDays, Clock, X } from 'lucide-react';

import type { ComponentType, MouseEvent } from 'react';

import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/utils';
import { formatLocaleDate, toDateLocale } from '@/utils/dateLocale';

interface QuickDuePickerProps {
  today: string;
  dueDate: string;
  dueTime: string;
  onDueDateChange: (value: string) => void;
  onDueTimeChange: (value: string) => void;
}

/** Clock time from an `<input type="time">` value, stable across server and browser. */
function formatDueTime(dueTime: string, locale: string): string {
  const match = /^(\d{2}):(\d{2})/.exec(dueTime);
  if (!match) return dueTime;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return new Date(Date.UTC(1970, 0, 1, hour, minute)).toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'UTC',
  });
}

/** Opens the native picker on click so the whole field works as one big target. */
function openPicker(event: MouseEvent<HTMLInputElement>) {
  try {
    event.currentTarget.showPicker?.();
  } catch {
    // showPicker is unsupported or blocked (e.g. cross-origin iframe); the browser default still applies.
  }
}

interface PickerFieldProps {
  type: 'date' | 'time';
  Icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  label: string;
  display: string;
  value: string;
  min?: string;
  lang: string;
  onChange: (value: string) => void;
}

/**
 * A pill-shaped field that shows a friendly, localized value (or a placeholder) and keeps
 * the native date/time input stretched invisibly on top, so the platform picker still handles
 * input and accessibility.
 */
function PickerField({ type, Icon, label, display, value, min, lang, onChange }: PickerFieldProps) {
  const filled = value !== '';
  return (
    <label
      className={cn(
        'relative flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm shadow-sm transition-[border-color,box-shadow,background-color] sm:min-h-10 sm:flex-none',
        'focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/15',
        filled
          ? 'border-blue-300 bg-blue-50/70 text-blue-900 dark:border-blue-400/50 dark:bg-blue-500/10 dark:text-blue-100'
          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-slate-600',
        type === 'date' ? 'sm:w-52' : 'sm:w-36'
      )}
    >
      <Icon
        className={cn(
          'h-4 w-4 flex-shrink-0',
          filled ? 'text-blue-700 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400'
        )}
        aria-hidden="true"
      />
      <span className={cn('truncate', filled && 'font-medium')} aria-hidden="true">
        {display}
      </span>
      <input
        type={type}
        lang={lang}
        value={value}
        min={min}
        aria-label={label}
        onClick={openPicker}
        onChange={event => onChange(event.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 [color-scheme:light_dark] [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
      />
    </label>
  );
}

/** Optional due date and time for quick add, shown as two tidy picker fields. */
export function QuickDuePicker({
  today,
  dueDate,
  dueTime,
  onDueDateChange,
  onDueTimeChange,
}: QuickDuePickerProps) {
  const { t, language } = useTranslation();
  const locale = toDateLocale(language);

  const dateDisplay = dueDate
    ? formatLocaleDate(parseISO(dueDate), language, {
        weekday: 'short',
        day: 'numeric',
        month: 'numeric',
        ...(today && dueDate.slice(0, 4) !== today.slice(0, 4) ? { year: 'numeric' } : {}),
      })
    : t('app.dashboard.quickAdd.pickDate');

  const timeDisplay = dueTime
    ? formatDueTime(dueTime, locale)
    : t('app.dashboard.quickAdd.dueTime');

  const handleDateChange = (value: string) => {
    onDueDateChange(value);
    if (!value) onDueTimeChange('');
  };

  const handleTimeChange = (value: string) => {
    onDueTimeChange(value);
    // A time without a day would be dropped on save, so assume today.
    if (value && !dueDate && today) onDueDateChange(today);
  };

  return (
    <div
      role="group"
      aria-label={t('app.dashboard.quickAdd.dueLabel')}
      className="flex items-center gap-2"
    >
      <PickerField
        type="date"
        Icon={CalendarDays}
        label={t('app.dashboard.quickAdd.pickDate')}
        display={dateDisplay}
        value={dueDate}
        min={today || undefined}
        lang={locale}
        onChange={handleDateChange}
      />
      <PickerField
        type="time"
        Icon={Clock}
        label={t('app.dashboard.quickAdd.dueTime')}
        display={timeDisplay}
        value={dueTime}
        lang={locale}
        onChange={handleTimeChange}
      />
      {(dueDate || dueTime) && (
        <button
          type="button"
          onClick={() => {
            onDueDateChange('');
            onDueTimeChange('');
          }}
          aria-label={t('app.dashboard.quickAdd.clearDue')}
          title={t('app.dashboard.quickAdd.clearDue')}
          className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
