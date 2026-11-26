'use client';

import { addDays, format, parseISO } from 'date-fns';
import { Clock, X } from 'lucide-react';

import { useTranslation } from '@/hooks/useTranslation';
import { toDateLocale } from '@/utils/dateLocale';

interface QuickDuePickerProps {
  today: string;
  dueDate: string;
  dueTime: string;
  onDueDateChange: (value: string) => void;
  onDueTimeChange: (value: string) => void;
}

const chipBase =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';
const chipIdle =
  'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-800 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-blue-400 dark:hover:text-blue-200';
const chipActive =
  'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-500/15 dark:text-blue-200';

/** Due date shortcuts (today, tomorrow, any day) and an optional time for quick add. */
export function QuickDuePicker({
  today,
  dueDate,
  dueTime,
  onDueDateChange,
  onDueTimeChange,
}: QuickDuePickerProps) {
  const { t, language } = useTranslation();
  const tomorrow = today ? format(addDays(parseISO(today), 1), 'yyyy-MM-dd') : '';
  const isCustom = dueDate !== '' && dueDate !== today && dueDate !== tomorrow;
  const locale = toDateLocale(language);

  const toggle = (value: string) => onDueDateChange(dueDate === value ? '' : value);

  return (
    <div
      role="group"
      aria-label={t('app.dashboard.quickAdd.dueLabel')}
      className="flex flex-wrap items-center gap-2"
    >
      <button
        type="button"
        aria-pressed={dueDate !== '' && dueDate === today}
        onClick={() => toggle(today)}
        disabled={!today}
        className={`${chipBase} ${dueDate !== '' && dueDate === today ? chipActive : chipIdle}`}
      >
        {t('app.dashboard.quickAdd.dueToday')}
      </button>
      <button
        type="button"
        aria-pressed={dueDate !== '' && dueDate === tomorrow}
        onClick={() => toggle(tomorrow)}
        disabled={!tomorrow}
        className={`${chipBase} ${dueDate !== '' && dueDate === tomorrow ? chipActive : chipIdle}`}
      >
        {t('app.dashboard.quickAdd.dueTomorrow')}
      </button>
      <input
        type="date"
        lang={locale}
        value={dueDate}
        min={today || undefined}
        onChange={event => onDueDateChange(event.target.value)}
        aria-label={t('app.dashboard.quickAdd.pickDate')}
        className={`${chipBase} ${isCustom ? chipActive : chipIdle} [color-scheme:light_dark]`}
      />
      {dueDate && (
        <>
          <label className={`${chipBase} ${dueTime ? chipActive : chipIdle} cursor-pointer`}>
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">{t('app.dashboard.quickAdd.dueTime')}</span>
            <input
              type="time"
              lang={locale}
              value={dueTime}
              onChange={event => onDueTimeChange(event.target.value)}
              className="bg-transparent [color-scheme:light_dark] focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              onDueDateChange('');
              onDueTimeChange('');
            }}
            aria-label={t('app.dashboard.quickAdd.clearDue')}
            title={t('app.dashboard.quickAdd.clearDue')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
