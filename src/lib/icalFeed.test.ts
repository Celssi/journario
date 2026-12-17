import { describe, expect, it } from 'vitest';

import {
  buildTasksCalendar,
  dueDayParts,
  escapeText,
  foldLine,
  htmlToPlainText,
  parseDueTime,
} from './icalFeed';

const base = {
  calendarName: 'Journario',
  baseUrl: 'https://example.test',
  now: new Date(Date.UTC(2026, 10, 26, 8, 0, 0)),
};

function unfold(ics: string): string {
  return ics.replace(/\r\n /g, '');
}

describe('parseDueTime', () => {
  it('parses valid times', () => {
    expect(parseDueTime('9:05')).toEqual({ h: 9, min: 5 });
    expect(parseDueTime('23:45')).toEqual({ h: 23, min: 45 });
  });

  it('returns null for out-of-range times', () => {
    expect(parseDueTime('24:00')).toBeNull();
    expect(parseDueTime('12:60')).toBeNull();
  });
});

describe('dueDayParts', () => {
  it('reads UTC midnight as that day', () => {
    expect(dueDayParts(new Date('2026-11-27'))).toEqual({ y: 2026, m: 11, d: 27 });
  });

  it('reads Helsinki local midnight as the same day', () => {
    expect(dueDayParts(new Date('2026-11-26T22:00:00Z'))).toEqual({ y: 2026, m: 11, d: 27 });
  });

  it('reads New York local midnight as the same day', () => {
    expect(dueDayParts(new Date('2026-11-27T05:00:00Z'))).toEqual({ y: 2026, m: 11, d: 27 });
  });
});

describe('buildTasksCalendar', () => {
  it('makes an all-day event for a task without a time', () => {
    const ics = buildTasksCalendar(
      [{ id: 'a1', title: 'Pay rent', dueDate: new Date('2026-12-31') }],
      base
    );
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231');
    expect(ics).toContain('DTEND;VALUE=DATE:20270101');
    expect(ics).toContain('UID:task-a1@journario');
    expect(ics).toContain('SUMMARY:Pay rent');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('makes a timed event in the user time zone', () => {
    const ics = buildTasksCalendar(
      [{ id: 'b2', title: 'Call', dueDate: new Date('2026-11-27'), dueTime: '23:45' }],
      { ...base, timeZone: 'Europe/Helsinki' }
    );
    expect(ics).toContain('DTSTART;TZID=Europe/Helsinki:20261127T234500');
    expect(ics).toContain('DTEND;TZID=Europe/Helsinki:20261128T001500');
  });

  it('falls back to floating time when the time zone is unknown', () => {
    const ics = buildTasksCalendar(
      [{ id: 'c3', title: 'X', dueDate: new Date('2026-11-27'), dueTime: '09:00' }],
      { ...base, timeZone: 'Not/AZone' }
    );
    expect(ics).toContain('DTSTART:20261127T090000');
  });

  it('includes a plain-text description and a link back', () => {
    const ics = unfold(
      buildTasksCalendar(
        [
          {
            id: 'd4',
            title: 'T',
            description: '<p>Buy milk, eggs</p>',
            dueDate: new Date('2026-11-27'),
          },
        ],
        base
      )
    );
    expect(ics).toContain('DESCRIPTION:Buy milk\\, eggs\\n\\nhttps://example.test/app/tasks/d4');
  });
});

describe('text helpers', () => {
  it('escapes special characters', () => {
    expect(escapeText('a,b;c\\d\ne')).toBe('a\\,b\\;c\\\\d\\ne');
  });

  it('strips html', () => {
    expect(htmlToPlainText('<ul><li>One</li><li>Two &amp; three</li></ul>')).toBe(
      '• One\n• Two & three'
    );
  });

  it('folds long lines at 75 octets', () => {
    const folded = foldLine('SUMMARY:' + 'ä'.repeat(60));
    const encoder = new TextEncoder();
    for (const part of folded.split('\r\n')) {
      expect(encoder.encode(part).length).toBeLessThanOrEqual(75);
    }
    expect(folded.replace(/\r\n /g, '')).toBe('SUMMARY:' + 'ä'.repeat(60));
  });
});

describe('unscheduled tasks', () => {
  it('lists them in one all-day event on today in the user time zone', () => {
    const ics = unfold(
      buildTasksCalendar([], {
        ...base,
        // 23:30 UTC on Nov 26 is already Nov 27 in Helsinki
        now: new Date(Date.UTC(2026, 10, 26, 23, 30)),
        timeZone: 'Europe/Helsinki',
        unscheduledTasks: [
          { id: 'u1', title: 'Read a book' },
          { id: 'u2', title: 'Fix bike, maybe' },
        ],
      })
    );
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(ics).toContain('UID:unscheduled-tasks@journario');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261127');
    expect(ics).toContain('DTEND;VALUE=DATE:20261128');
    expect(ics).toContain('SUMMARY:Aikatauluttamattomat tehtävät (2)');
    expect(ics).toContain(
      'DESCRIPTION:• Read a book\\n• Fix bike\\, maybe\\n\\nhttps://example.test/app/tasks'
    );
  });

  it('uses English when asked', () => {
    const ics = buildTasksCalendar([], {
      ...base,
      language: 'en',
      unscheduledTasks: [{ id: 'u1', title: 'A' }],
    });
    expect(ics).toContain('SUMMARY:Unscheduled tasks (1)');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261126');
  });

  it('adds no event when there are none', () => {
    const ics = buildTasksCalendar([], { ...base, unscheduledTasks: [] });
    expect(ics).not.toContain('BEGIN:VEVENT');
  });
});
