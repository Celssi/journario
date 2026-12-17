import { dueDayParts } from '@/lib/icalFeed';

/**
 * When to remind about a task, computed from its due date and the user's
 * profile settings:
 * - with a due time: leadMinutes before it
 * - date only: at dateOnlyHour o'clock on the due day
 * All wall-clock times are in the user's time zone. Missing profile settings
 * fall back to the defaults REMIND_BEFORE_MINUTES and DATE_ONLY_REMINDER_HOUR.
 */
export const REMIND_BEFORE_MINUTES = 30;
export const DATE_ONLY_REMINDER_HOUR = 8;
/** The lead times a user can pick in their profile. */
export const LEAD_MINUTE_OPTIONS = [15, 30, 60];
/** The scheduler runs every 30 minutes; a little slack covers late runs. */
export const REMINDER_WINDOW_MS = 35 * 60 * 1000;
export const DEFAULT_TIME_ZONE = 'Europe/Helsinki';

export interface ReminderTask {
  dueDate: Date;
  dueTime?: string | null;
}

export function parseDueTime(value: string | null | undefined): { h: number; min: number } | null {
  const match = value?.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = Number(match[1]);
  const min = Number(match[2]);
  if (h > 23 || min > 59) return null;
  return { h, min };
}

export function resolveTimeZone(value: unknown): string {
  if (typeof value === 'string' && value) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: value });
      return value;
    } catch {
      // fall through
    }
  }
  return DEFAULT_TIME_ZONE;
}

/** Offset of `timeZone` from UTC at `instant`, in milliseconds. */
function timeZoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second')
  );
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** The instant when the clock in `timeZone` shows the given wall time. */
export function zonedWallTimeToUtc(
  y: number,
  m: number,
  d: number,
  h: number,
  min: number,
  timeZone: string
): Date {
  const guess = Date.UTC(y, m - 1, d, h, min);
  const first = guess - timeZoneOffsetMs(new Date(guess), timeZone);
  // Re-check once in case the guess was on the other side of a DST change.
  const second = guess - timeZoneOffsetMs(new Date(first), timeZone);
  return new Date(second);
}

/** Validates the user's lead minutes; anything unknown falls back to 30. */
export function resolveLeadMinutes(value: unknown): number {
  return typeof value === 'number' && LEAD_MINUTE_OPTIONS.includes(value)
    ? value
    : REMIND_BEFORE_MINUTES;
}

/** Validates the user's hour for date-only tasks; anything else falls back to 8. */
export function resolveDateOnlyHour(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 23
    ? value
    : DATE_ONLY_REMINDER_HOUR;
}

export function reminderTime(
  task: ReminderTask,
  timeZone: string,
  leadMinutes: number = REMIND_BEFORE_MINUTES,
  dateOnlyHour: number = DATE_ONLY_REMINDER_HOUR
): Date {
  const { y, m, d } = dueDayParts(task.dueDate);
  const time = parseDueTime(task.dueTime);
  if (time) {
    const due = zonedWallTimeToUtc(y, m, d, time.h, time.min, timeZone);
    return new Date(due.getTime() - resolveLeadMinutes(leadMinutes) * 60 * 1000);
  }
  return zonedWallTimeToUtc(y, m, d, resolveDateOnlyHour(dateOnlyHour), 0, timeZone);
}

/** Identifies which due date a reminder was sent for, so a moved task is reminded again. */
export function reminderKey(task: ReminderTask): string {
  const { y, m, d } = dueDayParts(task.dueDate);
  const time = parseDueTime(task.dueTime);
  const date = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return time
    ? `${date}T${String(time.h).padStart(2, '0')}:${String(time.min).padStart(2, '0')}`
    : date;
}

export function isReminderDue(at: Date, now: Date): boolean {
  const diff = now.getTime() - at.getTime();
  return diff >= 0 && diff < REMINDER_WINDOW_MS;
}

type Lang = 'fi' | 'en';

export function reminderMessage(
  task: ReminderTask & { title: string },
  language: unknown
): { title: string; body: string } {
  const lang: Lang = language === 'en' ? 'en' : 'fi';
  const time = parseDueTime(task.dueTime);
  const hhmm = time
    ? `${String(time.h).padStart(2, '0')}:${String(time.min).padStart(2, '0')}`
    : '';
  if (lang === 'en') {
    return {
      title: time ? `Due at ${hhmm}` : 'Due today',
      body: task.title,
    };
  }
  return {
    title: time ? `Erääntyy klo ${hhmm.replace(':', '.')}` : 'Erääntyy tänään',
    body: task.title,
  };
}
