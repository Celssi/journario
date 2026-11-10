/** Civil calendar dates, formatted at UTC noon so server and browser agree. */

const WEEKDAY_DATES = Array.from(
  { length: 7 },
  (_, offset) => new Date(Date.UTC(2024, 0, 1 + offset, 12))
);

function civilUtcNoon(day: Date): Date {
  return new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), 12));
}

export function weekdayHeaders(
  shortFormatter: Intl.DateTimeFormat,
  longFormatter: Intl.DateTimeFormat
) {
  return WEEKDAY_DATES.map((day, key) => ({
    key,
    short: shortFormatter.format(day).replace(/\.$/, ''),
    long: longFormatter.format(day),
  }));
}

export function formatCalendarDayLabel(formatter: Intl.DateTimeFormat, day: Date): string {
  return formatter.format(civilUtcNoon(day));
}
