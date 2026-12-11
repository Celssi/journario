import { describe, expect, it } from 'vitest';

import {
  isReminderDue,
  reminderKey,
  reminderMessage,
  reminderTime,
  resolveDateOnlyHour,
  resolveLeadMinutes,
  resolveTimeZone,
  zonedWallTimeToUtc,
} from './taskReminders';

describe('zonedWallTimeToUtc', () => {
  it('handles Helsinki winter time (UTC+2)', () => {
    expect(zonedWallTimeToUtc(2026, 11, 27, 8, 0, 'Europe/Helsinki').toISOString()).toBe(
      '2026-11-27T06:00:00.000Z'
    );
  });

  it('handles Helsinki summer time (UTC+3)', () => {
    expect(zonedWallTimeToUtc(2026, 7, 1, 8, 0, 'Europe/Helsinki').toISOString()).toBe(
      '2026-07-01T05:00:00.000Z'
    );
  });

  it('handles a negative offset', () => {
    expect(zonedWallTimeToUtc(2026, 11, 27, 8, 0, 'America/New_York').toISOString()).toBe(
      '2026-11-27T13:00:00.000Z'
    );
  });
});

describe('reminderTime', () => {
  it('reminds at 8:00 local time for a date-only task by default', () => {
    const at = reminderTime({ dueDate: new Date('2026-11-27') }, 'Europe/Helsinki');
    expect(at.toISOString()).toBe('2026-11-27T06:00:00.000Z');
  });

  it('uses the chosen hour for a date-only task', () => {
    const at = reminderTime({ dueDate: new Date('2026-11-27') }, 'Europe/Helsinki', undefined, 18);
    expect(at.toISOString()).toBe('2026-11-27T16:00:00.000Z');
  });

  it('reminds 30 minutes before a timed task by default', () => {
    const at = reminderTime(
      { dueDate: new Date('2026-11-27'), dueTime: '14:15' },
      'Europe/Helsinki'
    );
    expect(at.toISOString()).toBe('2026-11-27T11:45:00.000Z');
  });

  it('reminds 15 minutes before a timed task when chosen', () => {
    const at = reminderTime(
      { dueDate: new Date('2026-11-27'), dueTime: '14:00' },
      'Europe/Helsinki',
      15
    );
    // 13:45 Helsinki winter time (UTC+2).
    expect(at.toISOString()).toBe('2026-11-27T11:45:00.000Z');
  });

  it('reminds 60 minutes before a timed task when chosen', () => {
    const at = reminderTime(
      { dueDate: new Date('2026-11-27'), dueTime: '14:00' },
      'Europe/Helsinki',
      60
    );
    // 13:00 Helsinki winter time (UTC+2).
    expect(at.toISOString()).toBe('2026-11-27T11:00:00.000Z');
  });

  it('crosses midnight for an early task', () => {
    const at = reminderTime({ dueDate: new Date('2026-11-27'), dueTime: '00:10' }, 'UTC');
    expect(at.toISOString()).toBe('2026-11-26T23:40:00.000Z');
  });
});

describe('resolveLeadMinutes', () => {
  it('accepts the offered lead times', () => {
    expect(resolveLeadMinutes(15)).toBe(15);
    expect(resolveLeadMinutes(30)).toBe(30);
    expect(resolveLeadMinutes(60)).toBe(60);
  });

  it('falls back to 30 for missing or invalid values', () => {
    expect(resolveLeadMinutes(undefined)).toBe(30);
    expect(resolveLeadMinutes(0)).toBe(30);
    expect(resolveLeadMinutes(45)).toBe(30);
    expect(resolveLeadMinutes('30')).toBe(30);
  });
});

describe('resolveDateOnlyHour', () => {
  it('accepts hours 0-23', () => {
    expect(resolveDateOnlyHour(0)).toBe(0);
    expect(resolveDateOnlyHour(8)).toBe(8);
    expect(resolveDateOnlyHour(23)).toBe(23);
  });

  it('falls back to 8 for missing or invalid values', () => {
    expect(resolveDateOnlyHour(undefined)).toBe(8);
    expect(resolveDateOnlyHour(-1)).toBe(8);
    expect(resolveDateOnlyHour(24)).toBe(8);
    expect(resolveDateOnlyHour(8.5)).toBe(8);
    expect(resolveDateOnlyHour('8')).toBe(8);
  });
});

describe('isReminderDue', () => {
  const at = new Date('2026-11-27T06:00:00Z');

  it('is due in the run right after the reminder time', () => {
    expect(isReminderDue(at, new Date('2026-11-27T06:00:05Z'))).toBe(true);
    expect(isReminderDue(at, new Date('2026-11-27T06:29:00Z'))).toBe(true);
  });

  it('is not due before the reminder time or after the window', () => {
    expect(isReminderDue(at, new Date('2026-11-27T05:59:00Z'))).toBe(false);
    expect(isReminderDue(at, new Date('2026-11-27T06:36:00Z'))).toBe(false);
  });
});

describe('reminderKey', () => {
  it('changes when the due date or time changes', () => {
    expect(reminderKey({ dueDate: new Date('2026-11-27') })).toBe('2026-11-27');
    expect(reminderKey({ dueDate: new Date('2026-11-27'), dueTime: '9:05' })).toBe(
      '2026-11-27T09:05'
    );
  });
});

describe('reminderMessage', () => {
  it('writes Finnish by default', () => {
    expect(
      reminderMessage({ title: 'Soita', dueDate: new Date(), dueTime: '14:15' }, undefined)
    ).toEqual({
      title: 'Erääntyy klo 14.15',
      body: 'Soita',
    });
  });

  it('writes English when asked', () => {
    expect(reminderMessage({ title: 'Call', dueDate: new Date() }, 'en')).toEqual({
      title: 'Due today',
      body: 'Call',
    });
  });
});

describe('resolveTimeZone', () => {
  it('falls back to Helsinki', () => {
    expect(resolveTimeZone('Nope/Zone')).toBe('Europe/Helsinki');
    expect(resolveTimeZone(undefined)).toBe('Europe/Helsinki');
    expect(resolveTimeZone('Europe/Oslo')).toBe('Europe/Oslo');
  });
});
