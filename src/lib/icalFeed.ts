/**
 * Builds an iCalendar (RFC 5545) feed of a user's open tasks, so they can
 * subscribe to it from Google Calendar, Apple Calendar or Outlook.
 */

export interface FeedTask {
  id: string;
  title: string;
  description?: string | null;
  dueDate: Date;
  dueTime?: string | null;
  updatedAt?: Date | null;
}

/** A task with no due date, listed in one summary event on today's date. */
export interface UnscheduledFeedTask {
  id: string;
  title: string;
}

export interface FeedOptions {
  calendarName: string;
  /** IANA time zone used for tasks that have a due time. */
  timeZone?: string | null;
  /** Origin used for links back to the task, e.g. https://journario.app */
  baseUrl: string;
  now?: Date;
  /** Shown together as a single all-day event on today's date. */
  unscheduledTasks?: UnscheduledFeedTask[];
  language?: 'fi' | 'en';
}

const TIMED_EVENT_MINUTES = 30;

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Due dates are saved as UTC midnight of the chosen day, but older or
 * recurring tasks may be local midnight. Shifting by 12 hours before reading
 * the UTC date gives the intended day for any offset between -12h and +12h.
 */
export function dueDayParts(dueDate: Date): { y: number; m: number; d: number } {
  const shifted = new Date(dueDate.getTime() + 12 * 60 * 60 * 1000);
  return { y: shifted.getUTCFullYear(), m: shifted.getUTCMonth() + 1, d: shifted.getUTCDate() };
}

function formatDate(y: number, m: number, d: number): string {
  return `${y}${pad(m)}${pad(d)}`;
}

function formatUtcStamp(date: Date): string {
  return (
    formatDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()) +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

function nextDay(y: number, m: number, d: number): { y: number; m: number; d: number } {
  const date = new Date(Date.UTC(y, m - 1, d + 1));
  return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
}

export function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/** Task descriptions come from a rich text editor; keep only readable text. */
export function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Fold lines longer than 75 octets, as RFC 5545 requires. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74; // continuation lines start with a space
    if (currentBytes + bytes > limit) {
      parts.push(current);
      current = '';
      currentBytes = 0;
    }
    current += char;
    currentBytes += bytes;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

/** Parses `HH:MM` / `H:MM` due times; null means all-day (calendar) or date-only reminder. */
export function parseDueTime(value: string | null | undefined): { h: number; min: number } | null {
  const match = value?.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = Number(match[1]);
  const min = Number(match[2]);
  if (h > 23 || min > 59) return null;
  return { h, min };
}

function isValidTimeZone(timeZone: string | null | undefined): timeZone is string {
  if (!timeZone) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

/** Today's date in the given time zone (UTC when unknown). */
export function todayParts(
  now: Date,
  timeZone: string | null
): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timeZone ?? 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

function unscheduledEvent(
  tasks: UnscheduledFeedTask[],
  options: FeedOptions,
  now: Date,
  timeZone: string | null
): string[] {
  const { y, m, d } = todayParts(now, timeZone);
  const end = nextDay(y, m, d);
  const url = `${options.baseUrl}/app/tasks`;
  const summary =
    options.language === 'en'
      ? `Unscheduled tasks (${tasks.length})`
      : `Aikatauluttamattomat tehtävät (${tasks.length})`;
  const list = tasks.map(task => `• ${task.title}`).join('\n');
  return [
    'BEGIN:VEVENT',
    'UID:unscheduled-tasks@journario',
    `DTSTAMP:${formatUtcStamp(now)}`,
    `LAST-MODIFIED:${formatUtcStamp(now)}`,
    `DTSTART;VALUE=DATE:${formatDate(y, m, d)}`,
    `DTEND;VALUE=DATE:${formatDate(end.y, end.m, end.d)}`,
    'TRANSP:TRANSPARENT',
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(`${list}\n\n${url}`)}`,
    `URL:${url}`,
    'END:VEVENT',
  ];
}

export function buildTasksCalendar(tasks: FeedTask[], options: FeedOptions): string {
  const now = options.now ?? new Date();
  const timeZone = isValidTimeZone(options.timeZone) ? options.timeZone : null;
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Journario//Tasks//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(options.calendarName)}`,
    'X-PUBLISHED-TTL:PT1H',
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
  ];
  if (timeZone) lines.push(`X-WR-TIMEZONE:${timeZone}`);

  for (const task of tasks) {
    const { y, m, d } = dueDayParts(task.dueDate);
    const time = parseDueTime(task.dueTime);
    const url = `${options.baseUrl}/app/tasks/${task.id}`;
    const description = [task.description ? htmlToPlainText(task.description) : '', url]
      .filter(Boolean)
      .join('\n\n');

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:task-${task.id}@journario`);
    lines.push(`DTSTAMP:${formatUtcStamp(now)}`);
    if (task.updatedAt) lines.push(`LAST-MODIFIED:${formatUtcStamp(task.updatedAt)}`);

    if (time) {
      const start = `${formatDate(y, m, d)}T${pad(time.h)}${pad(time.min)}00`;
      const endMinutes = time.h * 60 + time.min + TIMED_EVENT_MINUTES;
      const endDay = endMinutes >= 24 * 60 ? nextDay(y, m, d) : { y, m, d };
      const endMin = endMinutes % (24 * 60);
      const end = `${formatDate(endDay.y, endDay.m, endDay.d)}T${pad(Math.floor(endMin / 60))}${pad(endMin % 60)}00`;
      const tz = timeZone ? `;TZID=${timeZone}` : '';
      lines.push(`DTSTART${tz}:${start}`);
      lines.push(`DTEND${tz}:${end}`);
    } else {
      const end = nextDay(y, m, d);
      lines.push(`DTSTART;VALUE=DATE:${formatDate(y, m, d)}`);
      lines.push(`DTEND;VALUE=DATE:${formatDate(end.y, end.m, end.d)}`);
      lines.push('TRANSP:TRANSPARENT');
    }

    lines.push(`SUMMARY:${escapeText(task.title)}`);
    lines.push(`DESCRIPTION:${escapeText(description)}`);
    lines.push(`URL:${url}`);
    lines.push('END:VEVENT');
  }

  if (options.unscheduledTasks?.length) {
    lines.push(...unscheduledEvent(options.unscheduledTasks, options, now, timeZone));
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
