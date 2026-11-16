'use client';

import { Check, Minus, Plus } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { useEffect, useState } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useTranslation } from '@/hooks/useTranslation';
import { moodLabel } from '@/lib/moods';
import { JournalStore, SettingsStore } from '@/stores';
import {
  GARDEN_COLORS,
  type GardenDay,
  gardenColor,
  gardenWeeks,
  weeklyGoalFromSettings,
  weeklyRhythm,
} from '@/utils/journalGame';

/**
 * The current time, set after mount so the server render and the first
 * browser render agree, then refreshed every minute.
 */
function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function GoalStepper({ goal }: { goal: number }) {
  const { t } = useTranslation();
  const change = (next: number) => SettingsStore.updateSetting('weeklyGoal', next);
  const buttonClass =
    'flex h-7 w-7 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800';
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className={buttonClass}
        aria-label={t('app.dashboard.rhythm.goalLess')}
        disabled={goal <= 1}
        onClick={() => change(goal - 1)}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-[5.5rem] text-center text-xs text-slate-600 dark:text-slate-300">
        {t('app.dashboard.rhythm.goal', { count: goal })}
      </span>
      <button
        type="button"
        className={buttonClass}
        aria-label={t('app.dashboard.rhythm.goalMore')}
        disabled={goal >= 7}
        onClick={() => change(goal + 1)}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

function GardenCell({ day, label }: { day: GardenDay; label: string }) {
  const color = gardenColor(day);
  return (
    <span
      title={label}
      aria-label={label}
      className={`block w-full rounded-[2px] ${
        color ? '' : day.future ? 'bg-transparent' : 'bg-slate-200/80 dark:bg-slate-700/60'
      }`}
      style={{ aspectRatio: '1 / 1', ...(color ? { backgroundColor: color } : {}) }}
    />
  );
}

const LEGEND_MOODS = [
  'excited',
  'happy',
  'grateful',
  'calm',
  'neutral',
  'tired',
  'anxious',
  'sad',
  'angry',
];

export const RhythmGardenCard = observer(function RhythmGardenCard() {
  const { t } = useTranslation();
  const now = useNow();
  // The goal lives with the other local settings, so it needs no new data.
  const goal = weeklyGoalFromSettings(SettingsStore.settings.weeklyGoal);
  const weekStartsOn = SettingsStore.settings.weekStartsOn ?? 1;
  if (!now) return null;

  const entries = JournalStore.entries;
  const rhythm = weeklyRhythm(entries, now, goal, weekStartsOn);
  const weeks = gardenWeeks(entries, now, 52, weekStartsOn);
  const flowers = weeks.flat().filter(day => day.written).length;
  const dayLabel = (day: GardenDay) => {
    const date = `${day.date.getDate()}.${day.date.getMonth() + 1}.${day.date.getFullYear()}`;
    if (!day.written) return date;
    return day.mood
      ? `${date}: ${moodLabel(day.mood, t)}`
      : `${date}: ${t('app.dashboard.garden.noMood')}`;
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-lg">{t('app.dashboard.rhythm.title')}</CardTitle>
        <GoalStepper goal={goal} />
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex justify-between gap-1.5">
            {rhythm.days.map(day => (
              <div key={day.key} className="flex flex-1 flex-col items-center gap-1">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full sm:h-9 sm:w-9 ${
                    day.written
                      ? 'bg-blue-600 text-white dark:bg-blue-400 dark:text-slate-950'
                      : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                  } ${day.today ? 'ring-2 ring-blue-600 ring-offset-2 ring-offset-white dark:ring-blue-400 dark:ring-offset-slate-900' : ''} ${
                    day.future ? 'opacity-50' : ''
                  }`}
                  aria-label={`${t(`app.dashboard.rhythm.days.${day.date.getDay()}`)}: ${
                    day.written
                      ? t('app.dashboard.rhythm.written')
                      : t('app.dashboard.rhythm.notWritten')
                  }`}
                >
                  {day.written ? <Check className="h-4 w-4" /> : null}
                </span>
                <span
                  className={`text-xs ${
                    day.today
                      ? 'font-semibold text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {t(`app.dashboard.rhythm.days.${day.date.getDay()}`)}
                </span>
              </div>
            ))}
          </div>
          <p
            className={`mt-3 text-sm ${
              rhythm.met
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {rhythm.met
              ? t('app.dashboard.rhythm.met', { written: rhythm.written, goal })
              : t('app.dashboard.rhythm.progress', { written: rhythm.written, goal })}
            {rhythm.weeksInRow >= 2
              ? ` ${t('app.dashboard.rhythm.weeksInRow', { count: rhythm.weeksInRow })}`
              : ''}
          </p>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              <span aria-hidden>🦔 </span>
              {t('app.dashboard.garden.title')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('app.dashboard.garden.flowers', { count: flowers })}
            </p>
          </div>
          <div
            className="overflow-x-auto pb-1"
            // Right-to-left scrolling starts at the newest weeks on narrow screens.
            dir="rtl"
            role="img"
            aria-label={t('app.dashboard.garden.aria', { count: flowers })}
          >
            {/* Weeks stretch to the card width but never shrink below 8px. */}
            <div
              dir="ltr"
              className="grid min-w-max gap-[3px] sm:min-w-0"
              style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(8px, 1fr))` }}
            >
              {weeks.map(week => (
                <div key={week[0]?.key} className="flex flex-col gap-[3px]">
                  {week.map(day => (
                    <GardenCell key={day.key} day={day} label={dayLabel(day)} />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">
            {LEGEND_MOODS.map(mood => (
              <span
                key={mood}
                className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"
              >
                <span
                  className="h-2.5 w-2.5 rounded-[3px]"
                  style={{ backgroundColor: GARDEN_COLORS[mood] }}
                />
                {moodLabel(mood, t)}
              </span>
            ))}
            <span className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: '#84cc16' }} />
              {t('app.dashboard.garden.noMood')}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {t('app.dashboard.garden.hint')}
          </p>
        </div>
      </CardContent>
    </Card>
  );
});
