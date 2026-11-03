import { describe, expect, it } from 'vitest';

import {
  formatClockTime,
  formatDate,
  formatDateTime,
  formatDateWithWeekday,
  formatRelativeDay,
  formatShortDayMonth,
  formatTime,
} from './formatDate';

// Local wall-clock time, so the assertions hold in any timezone.
const date = new Date(2026, 9, 27, 11, 15, 42);
const t = (key: string) => key;

describe('formatDate helpers', () => {
  it('formats Finnish dates', () => {
    expect(formatDate(date, 'fi')).toBe('27.10.2026');
    expect(formatDateWithWeekday(date, 'fi')).toBe('ti 27.10.2026');
    expect(formatTime(date, 'fi')).toBe('11.15');
    expect(formatClockTime(date, 'fi')).toBe('klo 11.15');
    expect(formatDateTime(date, 'fi')).toBe('27.10.2026 klo 11.15');
    expect(formatShortDayMonth(date, 'fi')).toBe('27.10.');
  });

  it('formats English dates', () => {
    expect(formatDate(date, 'en')).toBe('Oct 27, 2026');
    expect(formatDateWithWeekday(date, 'en')).toBe('Tue, Oct 27, 2026');
    expect(formatTime(date, 'en').replace(/\s/g, ' ')).toBe('11:15 AM');
    expect(formatDateTime(date, 'en').replace(/\s/g, ' ')).toBe('Oct 27, 2026, 11:15 AM');
  });

  it('uses relative labels for today and yesterday', () => {
    const now = new Date(2026, 9, 28, 9, 0);
    expect(formatRelativeDay(new Date(2026, 9, 28, 1, 0), 'fi', t, now)).toBe('common.date.today');
    expect(formatRelativeDay(date, 'fi', t, now)).toBe('common.date.yesterday');
    expect(formatRelativeDay(new Date(2026, 9, 20), 'fi', t, now)).toBe('ti 20.10.2026');
  });

  it('returns an empty string for invalid input', () => {
    expect(formatDate('nope', 'fi')).toBe('');
  });
});
